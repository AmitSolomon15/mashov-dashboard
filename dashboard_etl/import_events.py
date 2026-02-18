import pandas as pd
import os
import mysql.connector

ATT_FILE = r"attendance.xlsx"
PERIOD_NAME = "רבעון א"  # חייב להיות עקבי עם מה שהגדרת גם לציונים, אם זו אותה תקופה

def normalize_class_code(grade_level, class_raw):
    if pd.isna(class_raw):
        return None
    return str(int(class_raw)) if str(class_raw).replace(".0","").isdigit() else str(class_raw).strip()

# ========= קריאת האקסל =========
df = pd.read_excel(ATT_FILE, sheet_name=0)

df.columns = df.columns.fillna("")
df = df.loc[:, df.columns != ""]

base_cols = ["מס'", "ת.ז. התלמיד", "שם התלמיד", "שכבה", "כיתה"]
event_cols = [c for c in df.columns if c not in base_cols and str(c).strip() != ""]

long_df = df.melt(
    id_vars=base_cols,
    value_vars=event_cols,
    var_name="event_type",
    value_name="event_count"
).dropna(subset=["event_count"])

# ניקוי
long_df["student_name"] = long_df["שם התלמיד"].astype(str).str.strip()
long_df["tz"] = long_df["ת.ז. התלמיד"].astype(str).replace({"nan": None}).where(~long_df["ת.ז. התלמיד"].isna(), None)
long_df["grade_level"] = long_df["שכבה"].astype(str).str.strip()
long_df["class_code"] = [
    normalize_class_code(g, c) for g, c in zip(long_df["grade_level"], long_df["כיתה"])
]
long_df["event_count"] = pd.to_numeric(long_df["event_count"], errors="coerce")
long_df = long_df.dropna(subset=["event_count", "student_name", "grade_level", "class_code", "event_type"])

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
    (PERIOD_NAME, "attendance_excel")
)
period_id = cursor.lastrowid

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
    # === Normalize tz (handle NaN / empty) ===
    if tz is None or (isinstance(tz, float) and pd.isna(tz)):
        tz = None
    else:
        tz = str(tz).strip()
        if tz.lower() == "nan" or tz == "":
            tz = None

    # === If tz exists, try to find existing student ===
    if tz:
        cursor.execute("SELECT student_id FROM students WHERE tz=%s LIMIT 1", (tz,))
        row = cursor.fetchone()
        if row:
            student_id = row[0]
            cursor.execute(
                "UPDATE students SET student_name=%s WHERE student_id=%s",
                (student_name, student_id)
            )
            return student_id

    # === No tz: create new student record ===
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

def upsert_event_type_and_get_id(name):
    cursor.execute(
        """
        INSERT INTO event_types (event_type_name)
        VALUES (%s)
        ON DUPLICATE KEY UPDATE event_type_id=LAST_INSERT_ID(event_type_id)
        """,
        (name,)
    )
    return cursor.lastrowid

insert_fact = """
INSERT INTO fact_event_counts
(student_id, class_id, period_id, event_type_id, event_count)
VALUES (%s, %s, %s, %s, %s)
ON DUPLICATE KEY UPDATE event_count=VALUES(event_count)
"""

for r in long_df.itertuples(index=False):
    student_id = upsert_student_and_get_id(r.tz, r.student_name)
    class_id = upsert_class_and_get_id(r.grade_level, r.class_code)
    upsert_enrollment(student_id, class_id, period_id)

    event_type_id = upsert_event_type_and_get_id(str(r.event_type).strip())
    cursor.execute(insert_fact, (student_id, class_id, period_id, event_type_id, float(r.event_count)))

conn.commit()
cursor.close()
conn.close()

print("Attendance/Event counts import: Done.")
