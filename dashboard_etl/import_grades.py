import re
import os
import pandas as pd
import mysql.connector

GRADES_FILE = r"grades.xlsx"
PERIOD_NAME = "רבעון א"  # שנה לפי הקובץ שאתה מעלה

def normalize_class_code(grade_level, class_raw):
    # באקסלים שלך class_raw הוא מספר (1-4). נהפוך למחרוזת יציבה.
    if pd.isna(class_raw):
        return None
    return str(int(class_raw)) if str(class_raw).replace(".0","").isdigit() else str(class_raw).strip()

def parse_subject_teacher(col_name: str):
    """
    אצלך זה נראה כמו: 'אנגלית- ישראל ישראלי' או 'מתמטיקה-ישראל ישראלי.3'
    נשמור assessment_key = שם העמודה המקורי, ונחלץ subject/teacher מהבסיס בלי .N
    """
    col = str(col_name).strip()
    base = re.sub(r"\.\d+$", "", col).strip()  # מוריד .1 .2 ...
    if "-" in base:
        subject, teacher = [p.strip() for p in base.split("-", 1)]
    elif "–" in base:
        subject, teacher = [p.strip() for p in base.split("–", 1)]
    else:
        subject, teacher = base, None
    teacher = teacher if teacher not in (None, "") else None
    return subject, teacher, col  # assessment_key = col (כולל .N אם יש)

# ========= קריאת האקסל =========
df = pd.read_excel(GRADES_FILE, sheet_name=0)

# ========= ניקוי כותרות ריקות =========
df.columns = df.columns.fillna("")
df = df.loc[:, df.columns != ""]

base_cols = ["מס'", "ת.ז", "שם התלמיד", "שכבה", "כיתה"]

grade_cols = [
    c for c in df.columns
    if c not in base_cols and c != "ממוצע" and isinstance(c, str) and c.strip() != ""
]

# ========= המרה ל"ארוך" =========
long_df = df.melt(
    id_vars=base_cols,
    value_vars=grade_cols,
    var_name="raw_col",
    value_name="score"
).dropna(subset=["score"])

# ========= חילוץ subject/teacher + assessment_key =========
parsed = long_df["raw_col"].apply(parse_subject_teacher)
long_df["subject"] = parsed.apply(lambda x: x[0])
long_df["teacher"] = parsed.apply(lambda x: x[1])
long_df["assessment_key"] = parsed.apply(lambda x: x[2])

# ========= ניקוי שדות =========
long_df["student_name"] = long_df["שם התלמיד"].astype(str).str.strip()
long_df["tz"] = long_df["ת.ז"].astype(str).replace({"nan": None}).where(~long_df["ת.ז"].isna(), None)
long_df["grade_level"] = long_df["שכבה"].astype(str).str.strip()
long_df["class_code"] = [
    normalize_class_code(g, c) for g, c in zip(long_df["grade_level"], long_df["כיתה"])
]
long_df["score"] = pd.to_numeric(long_df["score"], errors="coerce")
long_df = long_df.dropna(subset=["score", "student_name", "grade_level", "class_code", "subject"])

# ========= חיבור ל-MySQL =========
conn = mysql.connector.connect(
    host=os.getenv("DB_HOST", "localhost"),
    user=os.getenv("DB_USER", "root"),
    password=os.getenv("DB_PASSWORD"),
    database=os.getenv("DB_NAME", "excel_import")
)

cursor = conn.cursor()

# ========= upsert תקופה =========
cursor.execute(
    """
    INSERT INTO periods (period_name, source_file)
    VALUES (%s, %s)
    ON DUPLICATE KEY UPDATE period_id=LAST_INSERT_ID(period_id)
    """,
    (PERIOD_NAME, "grades_excel")
)
period_id = cursor.lastrowid

# ========= פונקציות upsert ל-dimensions =========
def upsert_and_get_id(table, id_col, name_col, value):
    cursor.execute(
        f"""
        INSERT INTO {table} ({name_col})
        VALUES (%s)
        ON DUPLICATE KEY UPDATE {id_col}=LAST_INSERT_ID({id_col})
        """,
        (value,)
    )
    return cursor.lastrowid

def upsert_class_and_get_id(grade_level, class_code):
    cursor.execute(
        """
        INSERT INTO classes (grade_level, class_code)
        VALUES (%s, %s)
        ON DUPLICATE KEY UPDATE class_id=LAST_INSERT_ID(class_id)
        """,
        (grade_level, class_code)
    )
    return cursor.lastrowid

def upsert_student_and_get_id(tz, student_name):
    # נרמל ת"ז
    if tz is None or (isinstance(tz, float) and pd.isna(tz)):
        tz = None
    else:
        tz = str(tz).strip()
        if tz.lower() == "nan" or tz == "":
            tz = None

    # אם יש ת"ז – ננסה למצוא תלמיד קיים
    if tz:
        cursor.execute("SELECT student_id FROM students WHERE tz=%s LIMIT 1", (tz,))
        row = cursor.fetchone()
        if row:
            student_id = row[0]
            cursor.execute("UPDATE students SET student_name=%s WHERE student_id=%s", (student_name, student_id))
            return student_id

    # אין ת"ז – ניצור רשומה חדשה
    cursor.execute(
        "INSERT INTO students (tz, student_name) VALUES (%s, %s)",
        (tz, student_name)
    )
    return cursor.lastrowid


def upsert_enrollment(student_id, class_id, period_id):
    cursor.execute(
        """
        INSERT IGNORE INTO student_class_enrollments (student_id, class_id, period_id)
        VALUES (%s, %s, %s)
        """,
        (student_id, class_id, period_id)
    )

# ========= הכנסת FACT =========
insert_fact = """
INSERT INTO fact_grades
(student_id, class_id, period_id, subject_id, teacher_id, assessment_key, score)
VALUES (%s, %s, %s, %s, %s, %s, %s)
ON DUPLICATE KEY UPDATE score=VALUES(score)
"""

for r in long_df.itertuples(index=False):
    student_id = upsert_student_and_get_id(r.tz, r.student_name)
    class_id = upsert_class_and_get_id(r.grade_level, r.class_code)
    upsert_enrollment(student_id, class_id, period_id)

    subject_id = upsert_and_get_id("subjects", "subject_id", "subject_name", r.subject)
    teacher_id = None
    if r.teacher:
        teacher_id = upsert_and_get_id("teachers", "teacher_id", "teacher_name", r.teacher)

    cursor.execute(insert_fact, (
        student_id, class_id, period_id, subject_id, teacher_id, r.assessment_key, float(r.score)
    ))

conn.commit()
cursor.close()
conn.close()

print("Grades import: Done.")
