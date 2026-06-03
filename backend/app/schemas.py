from __future__ import annotations

from datetime import date as Date
from datetime import datetime as DateTime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


TransactionType = Literal["income", "expense"]


class TransactionBase(BaseModel):
    type: TransactionType
    amount: float = Field(gt=0)
    category: str = Field(min_length=2, max_length=80)
    date: Date
    note: str | None = Field(default=None, max_length=255)

    @field_validator("category")
    @classmethod
    def normalize_category(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("note")
    @classmethod
    def clean_note(cls, value: str | None) -> str | None:
        if value is None:
            return value
        cleaned = value.strip()
        return cleaned or None


class TransactionCreate(TransactionBase):
    pass


class TransactionUpdate(BaseModel):
    type: TransactionType | None = None
    amount: float | None = Field(default=None, gt=0)
    category: str | None = Field(default=None, min_length=2, max_length=80)
    date: Date | None = None
    note: str | None = Field(default=None, max_length=255)

    @field_validator("category")
    @classmethod
    def normalize_category(cls, value: str | None) -> str | None:
        return value.strip().lower() if value else value

    @field_validator("note")
    @classmethod
    def clean_note(cls, value: str | None) -> str | None:
        if value is None:
            return value
        cleaned = value.strip()
        return cleaned or None


class TransactionOut(TransactionBase):
    id: int
    created_at: DateTime
    updated_at: DateTime

    model_config = ConfigDict(from_attributes=True)


class CategoryBudgetIn(BaseModel):
    category: str = Field(min_length=2, max_length=80)
    amount: float = Field(ge=0)

    @field_validator("category")
    @classmethod
    def normalize_category(cls, value: str) -> str:
        return value.strip().lower()


class CategoryBudgetOut(CategoryBudgetIn):
    id: int

    model_config = ConfigDict(from_attributes=True)


class BudgetUpsert(BaseModel):
    total_budget: float = Field(ge=0)
    category_budgets: list[CategoryBudgetIn] = Field(default_factory=list)


class BudgetOut(BaseModel):
    id: int | None = None
    month: str
    total_budget: float
    category_budgets: list[CategoryBudgetOut] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


class DashboardSummary(BaseModel):
    month: str
    current_balance: float
    monthly_income: float
    monthly_expense: float
    total_budget: float
    remaining_budget: float
    expense_ratio_percent: float
    budget_status: str


class BudgetWarning(BaseModel):
    category: str
    spent: float
    limit: float
    percentage: float
    status: str
    message: str


class Insight(BaseModel):
    title: str
    message: str
    severity: Literal["info", "warning", "danger", "success"] = "info"
    category: str | None = None
    value: float | None = None


class PredictionOut(BaseModel):
    month: str
    predicted_end_balance: float
    current_balance: float
    predicted_remaining_cashflow: float
    confidence: str
    method: str
