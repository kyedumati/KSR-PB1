from datetime import date, datetime
from decimal import Decimal

from email_validator import EmailNotValidError, validate_email
from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy import text

from connection import get_db_connection
from models.leave_model import LeaveFormRequest

router = APIRouter(tags=["leave"])

LEAVE_TYPE_CODES = {
    "PL": "PL",
    "sick leave": "SL",
    "Earned leave": "EL",
}


def reject(message: str, status_code: int = 400):
    return JSONResponse(status_code=status_code, content={"message": message})


def leave_type_code(leave_type: str, gender: str):
    if leave_type == "parental leave":
        if gender == "F":
            return "ML"
        if gender == "M":
            return "PL"
        return None
    return LEAVE_TYPE_CODES.get(leave_type)


@router.post("/leaveform")
def submit_leave(body: LeaveFormRequest, conn=Depends(get_db_connection)):
    if not body.email_id:
        return reject("Email is required")
    try:
        email = validate_email(body.email_id, check_deliverability=False).normalized
    except EmailNotValidError:
        return reject("Enter a valid email")

    if not body.start_date:
        return reject("Start date is required")
    if not body.end_date:
        return reject("End date is required")
    try:
        start_date = date.fromisoformat(body.start_date)
        end_date = date.fromisoformat(body.end_date)
    except ValueError:
        return reject("Enter valid start and end dates")
    if end_date < start_date:
        return reject("End date must be on or after the start date")

    if body.gender not in {"M", "F", "Other"}:
        return reject("Gender is not valid")
    if body.day_type not in {None, "full", "half"}:
        return reject("Day type is not valid")

    code = leave_type_code(body.leave_type or "", body.gender)
    if body.leave_type == "parental leave" and body.gender == "Other":
        return reject("Parental leave needs Male or Female")
    if code is None:
        return reject("Leave type is not valid")

    reason = (body.reason or "").strip()
    if not reason:
        return reject("Reason is required")
    if len(reason) > 255:
        return reject("Reason must be 255 characters or less")

    if body.day_type == "half":
        if start_date != end_date:
            return reject("Half day must start and end on the same date")
        duration = "first_half"
        days = Decimal("0.5")
    else:
        duration = "full"
        days = Decimal((end_date - start_date).days + 1)

    employee = conn.execute(
        text("SELECT id FROM employees WHERE email = :email"),
        {"email": email},
    ).mappings().first()
    if employee is None:
        return reject("No employee found for this email", 404)

    leave_type = conn.execute(
        text("SELECT id FROM leave_types WHERE code = :code"),
        {"code": code},
    ).mappings().first()
    if leave_type is None:
        return reject("Leave type is not valid")

    try:
        result = conn.execute(
            text(
                """
                INSERT INTO leave_requests
                    (employee_id, leave_type_id, start_date, end_date, duration, days, reason, status, applied_at)
                VALUES
                    (:employee_id, :leave_type_id, :start_date, :end_date, :duration, :days, :reason, 'pending', :applied_at)
                """
            ),
            {
                "employee_id": employee["id"],
                "leave_type_id": leave_type["id"],
                "start_date": start_date,
                "end_date": end_date,
                "duration": duration,
                "days": days,
                "reason": reason,
                "applied_at": datetime.now(),
            },
        )
        conn.commit()
    except Exception:
        conn.rollback()
        raise

    return JSONResponse(
        status_code=201,
        content={
            "id": result.lastrowid,
            "employee_id": employee["id"],
            "email_id": email,
            "leave_type": body.leave_type,
            "gender": body.gender,
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat(),
            "day_type": body.day_type or "full",
            "days": float(days),
            "reason": reason,
            "status": "pending",
        },
    )
