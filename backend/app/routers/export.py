import csv
from datetime import date
from io import BytesIO, StringIO

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response, StreamingResponse
from sqlalchemy.orm import Session

from app.ai import month_bounds
from app.database import get_db
from app.models import Budget, Transaction

router = APIRouter(prefix="/export", tags=["export"])


def default_month() -> str:
    return date.today().strftime("%Y-%m")


@router.get("/transactions.csv")
def export_transactions_csv(
    start_date: date | None = None,
    end_date: date | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(Transaction)
    if start_date:
        query = query.filter(Transaction.date >= start_date)
    if end_date:
        query = query.filter(Transaction.date <= end_date)

    transactions = query.order_by(Transaction.date.desc(), Transaction.id.desc()).all()
    buffer = StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["id", "type", "amount", "category", "date", "note", "created_at"])

    for item in transactions:
        writer.writerow([item.id, item.type, item.amount, item.category, item.date.isoformat(), item.note or "", item.created_at.isoformat()])

    filename = "transactions.csv"
    headers = {"Content-Disposition": f'attachment; filename="{filename}"'}
    return Response(buffer.getvalue(), media_type="text/csv", headers=headers)


@router.get("/report.pdf")
def export_report_pdf(month: str = Query(default_factory=default_month), db: Session = Depends(get_db)):
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import getSampleStyleSheet
        from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
        from reportlab.lib import colors
    except ImportError:
        return Response("reportlab belum terinstall", status_code=501)

    start, end = month_bounds(month)
    transactions = db.query(Transaction).filter(Transaction.date >= start, Transaction.date <= end).order_by(Transaction.date.asc()).all()
    budget = db.query(Budget).filter(Budget.month == month).first()

    income = sum(item.amount for item in transactions if item.type == "income")
    expense = sum(item.amount for item in transactions if item.type == "expense")
    total_budget = budget.total_budget if budget else 0
    remaining_budget = total_budget - expense

    pdf_buffer = BytesIO()
    doc = SimpleDocTemplate(pdf_buffer, pagesize=A4)
    styles = getSampleStyleSheet()
    story = [
        Paragraph("AI Personal Finance Tracker", styles["Title"]),
        Paragraph(f"Laporan Bulanan: {month}", styles["Heading2"]),
        Spacer(1, 12),
    ]

    summary_rows = [
        ["Metrik", "Nominal"],
        ["Pemasukan", f"Rp {income:,.0f}"],
        ["Pengeluaran", f"Rp {expense:,.0f}"],
        ["Budget", f"Rp {total_budget:,.0f}"],
        ["Sisa Budget", f"Rp {remaining_budget:,.0f}"],
    ]
    summary_table = Table(summary_rows, colWidths=[180, 220])
    summary_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0f766e")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#d1d5db")),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("PADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.extend([summary_table, Spacer(1, 16), Paragraph("Riwayat Transaksi", styles["Heading2"])])

    transaction_rows = [["Tanggal", "Tipe", "Kategori", "Nominal", "Catatan"]]
    for item in transactions[:40]:
        transaction_rows.append([item.date.isoformat(), item.type, item.category, f"Rp {item.amount:,.0f}", item.note or "-"])

    transaction_table = Table(transaction_rows, colWidths=[75, 60, 85, 95, 185])
    transaction_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1f2937")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#e5e7eb")),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8),
                ("PADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    story.append(transaction_table)

    doc.build(story)
    pdf_buffer.seek(0)
    headers = {"Content-Disposition": f'attachment; filename="finance-report-{month}.pdf"'}
    return StreamingResponse(pdf_buffer, media_type="application/pdf", headers=headers)
