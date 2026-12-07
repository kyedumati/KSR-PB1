from pydantic import BaseModel


class LeaveFormRequest(BaseModel):
    employee_id: str | None = None
    email_id: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    leave_type: str | None = None
    gender: str | None = None
    day_type: str | None = None
    reason: str | None = None
