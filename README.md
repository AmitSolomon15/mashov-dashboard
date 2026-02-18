# ETL (Excel -> MySQL)

## Prerequisites
- Python 3.10+
- MySQL
- pip

## Setup
1. Install dependencies:
   pip install pandas mysql-connector-python openpyxl

2. Create `.env` in repo root (copy from `.env.example`) and set DB_PASSWORD.

## Run
python dashboard_etl/import_events.py
python dashboard_etl/import_grades.py

## Input files
- dashboard_etl/attendance.xlsx
- dashboard_etl/grades.xlsx
