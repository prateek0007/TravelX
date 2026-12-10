"""create flights and bookings tables

Revision ID: 0001
Revises:
Create Date: 2026-12-10
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "flights",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("airline", sa.String(100), nullable=False),
        sa.Column("origin", sa.String(100), nullable=False),
        sa.Column("destination", sa.String(100), nullable=False),
        sa.Column("price", sa.Integer(), nullable=False),
    )
    op.create_index("ix_flights_origin", "flights", ["origin"])
    op.create_index("ix_flights_destination", "flights", ["destination"])

    op.create_table(
        "bookings",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("flight_id", sa.Integer(), sa.ForeignKey("flights.id"), nullable=False),
        sa.Column("passenger_name", sa.String(100), nullable=False),
        sa.Column("passenger_email", sa.String(255), nullable=False),
        sa.Column("seats", sa.Integer(), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_bookings_flight_id", "bookings", ["flight_id"])


def downgrade() -> None:
    op.drop_index("ix_bookings_flight_id", table_name="bookings")
    op.drop_table("bookings")
    op.drop_index("ix_flights_destination", table_name="flights")
    op.drop_index("ix_flights_origin", table_name="flights")
    op.drop_table("flights")
