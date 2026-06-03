from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.database import SessionLocal, init_db
from app.models import Budget, CategoryBudget, Transaction


def add_months(source: date, delta: int) -> date:
    month = source.month + delta
    year = source.year
    while month <= 0:
        month += 12
        year -= 1
    while month > 12:
        month -= 12
        year += 1
    day = min(source.day, 28)
    return date(year, month, day)


def make_transaction(transaction_type: str, amount: float, category: str, day: date, note: str) -> Transaction:
    return Transaction(type=transaction_type, amount=amount, category=category, date=day, note=note)


def seed_transactions(db: Session):
    if db.query(Transaction).count() > 0:
        return

    today = date.today()
    first_this_month = today.replace(day=1)
    records: list[Transaction] = []

    def append_if_not_future(transaction: Transaction):
        if transaction.date <= today:
            records.append(transaction)

    for offset in range(-3, 1):
        month_start = add_months(first_this_month, offset)
        month_factor = 1 + (offset + 3) * 0.04

        month_records = [
            make_transaction("income", 8500000, "gaji", month_start + timedelta(days=0), "Gaji bulanan"),
            make_transaction("income", 1200000 + (offset + 3) * 150000, "freelance", month_start + timedelta(days=4), "Proyek sampingan"),
            make_transaction("expense", 850000 * month_factor, "makanan", month_start + timedelta(days=2), "Belanja dapur"),
            make_transaction("expense", 420000 * month_factor, "transportasi", month_start + timedelta(days=5), "Bensin dan parkir"),
            make_transaction("expense", 950000, "tagihan", month_start + timedelta(days=7), "Listrik, air, internet"),
            make_transaction("expense", 300000 + (offset + 3) * 75000, "hiburan", month_start + timedelta(days=10), "Akhir pekan"),
            make_transaction("expense", 500000, "kesehatan", month_start + timedelta(days=12), "Obat dan vitamin"),
            make_transaction("expense", 650000 * month_factor, "belanja", month_start + timedelta(days=15), "Kebutuhan rumah"),
            make_transaction("expense", 700000, "pendidikan", month_start + timedelta(days=18), "Kursus online"),
        ]
        for transaction in month_records:
            append_if_not_future(transaction)

    db.add_all(records)
    db.commit()


def seed_budget(db: Session):
    month = date.today().strftime("%Y-%m")
    budget = db.query(Budget).filter(Budget.month == month).first()
    if budget:
        return

    budget = Budget(month=month, total_budget=6000000)
    budget.category_budgets = [
        CategoryBudget(category="makanan", amount=1800000),
        CategoryBudget(category="transportasi", amount=800000),
        CategoryBudget(category="hiburan", amount=600000),
        CategoryBudget(category="tagihan", amount=1200000),
        CategoryBudget(category="kesehatan", amount=700000),
        CategoryBudget(category="pendidikan", amount=900000),
        CategoryBudget(category="belanja", amount=1000000),
    ]
    db.add(budget)
    db.commit()


def main():
    init_db()
    db = SessionLocal()
    try:
        seed_transactions(db)
        seed_budget(db)
        print("Data dummy berhasil dibuat.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
