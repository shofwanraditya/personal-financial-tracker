from __future__ import annotations

from collections import defaultdict
from calendar import monthrange
from datetime import date, timedelta

import numpy as np
from sklearn.linear_model import LinearRegression

from app.models import Budget, Transaction
from app.schemas import Insight


def month_bounds(month: str) -> tuple[date, date]:
    year, month_number = [int(part) for part in month.split("-")]
    last_day = monthrange(year, month_number)[1]
    return date(year, month_number, 1), date(year, month_number, last_day)


def previous_month(month: str) -> str:
    year, month_number = [int(part) for part in month.split("-")]
    if month_number == 1:
        return f"{year - 1}-12"
    return f"{year}-{month_number - 1:02d}"


def transaction_effect(transaction: Transaction) -> float:
    return transaction.amount if transaction.type == "income" else -transaction.amount


def expense_by_category(transactions: list[Transaction]) -> dict[str, float]:
    totals: dict[str, float] = defaultdict(float)
    for transaction in transactions:
        if transaction.type == "expense":
            totals[transaction.category] += transaction.amount
    return dict(totals)


def build_insights(
    current_transactions: list[Transaction],
    previous_transactions: list[Transaction],
    budget: Budget | None,
    month: str,
) -> list[Insight]:
    insights: list[Insight] = []
    current_expense = expense_by_category(current_transactions)
    previous_expense = expense_by_category(previous_transactions)
    total_expense = sum(current_expense.values())

    for category, current_value in sorted(current_expense.items(), key=lambda item: item[1], reverse=True):
        previous_value = previous_expense.get(category, 0)
        if previous_value > 0:
            growth = ((current_value - previous_value) / previous_value) * 100
            if growth >= 15:
                insights.append(
                    Insight(
                        title=f"Pengeluaran {category} naik",
                        message=f"Pengeluaran {category} bulan ini naik {growth:.0f}% dari bulan sebelumnya.",
                        severity="warning",
                        category=category,
                        value=growth,
                    )
                )
        elif current_value > 0 and total_expense > 0 and current_value / total_expense >= 0.25:
            insights.append(
                Insight(
                    title=f"{category.title()} menjadi kategori besar",
                    message=f"{category.title()} menyerap {current_value / total_expense * 100:.0f}% dari total pengeluaran bulan ini.",
                    severity="info",
                    category=category,
                    value=current_value,
                )
            )

    if total_expense:
        top_category, top_amount = max(current_expense.items(), key=lambda item: item[1])
        saving_target = top_amount * 0.1
        insights.append(
            Insight(
                title="Rekomendasi penghematan",
                message=f"Kurangi 10% pengeluaran {top_category} untuk menghemat sekitar Rp {saving_target:,.0f} bulan ini.",
                severity="success",
                category=top_category,
                value=saving_target,
            )
        )

    if budget and budget.total_budget > 0:
        start, end = month_bounds(month)
        today = min(max(date.today(), start), end)
        elapsed_days = max((today - start).days + 1, 1)
        daily_spending = total_expense / elapsed_days
        remaining_budget = budget.total_budget - total_expense

        if remaining_budget < 0:
            insights.append(
                Insight(
                    title="Budget sudah terlewati",
                    message=f"Pengeluaran bulan ini melewati budget sebesar Rp {abs(remaining_budget):,.0f}.",
                    severity="danger",
                    value=remaining_budget,
                )
            )
        elif daily_spending > 0:
            days_until_empty = int(remaining_budget / daily_spending)
            predicted_empty_date = today + timedelta(days=days_until_empty)
            if predicted_empty_date < end:
                insights.append(
                    Insight(
                        title="Sisa budget berisiko habis",
                        message=f"Dengan pola saat ini, sisa budget diperkirakan habis sekitar {predicted_empty_date.isoformat()}.",
                        severity="warning",
                        value=days_until_empty,
                    )
                )

    if not insights:
        insights.append(
            Insight(
                title="Keuangan bulan ini stabil",
                message="Belum ada kenaikan pengeluaran yang mencolok dibanding bulan sebelumnya.",
                severity="success",
            )
        )

    return insights[:8]


def predict_end_balance(transactions: list[Transaction], month: str) -> dict[str, float | str]:
    start, end = month_bounds(month)
    today = min(max(date.today(), start), end)

    opening_balance = sum(transaction_effect(item) for item in transactions if item.date < start)
    ordered = sorted(
        [item for item in transactions if start <= item.date <= today],
        key=lambda item: item.date,
    )
    current_balance = opening_balance + sum(transaction_effect(item) for item in ordered)

    daily_balance: dict[date, float] = {}
    running_balance = opening_balance
    cursor = start
    index = 0

    while cursor <= today:
        while index < len(ordered) and ordered[index].date == cursor:
            running_balance += transaction_effect(ordered[index])
            index += 1
        daily_balance[cursor] = running_balance
        cursor += timedelta(days=1)

    if len(daily_balance) < 3:
        return {
            "predicted_end_balance": current_balance,
            "current_balance": current_balance,
            "predicted_remaining_cashflow": 0.0,
            "confidence": "low",
            "method": "fallback: data belum cukup",
        }

    days = np.array([(day - start).days + 1 for day in daily_balance.keys()]).reshape(-1, 1)
    balances = np.array(list(daily_balance.values()))
    model = LinearRegression()
    model.fit(days, balances)

    end_day_number = (end - start).days + 1
    predicted_end_balance = float(model.predict(np.array([[end_day_number]]))[0])
    predicted_remaining_cashflow = predicted_end_balance - current_balance

    data_points = len(daily_balance)
    confidence = "high" if data_points >= 20 else "medium" if data_points >= 10 else "low"

    return {
        "predicted_end_balance": predicted_end_balance,
        "current_balance": current_balance,
        "predicted_remaining_cashflow": predicted_remaining_cashflow,
        "confidence": confidence,
        "method": "LinearRegression dari saldo harian",
    }
