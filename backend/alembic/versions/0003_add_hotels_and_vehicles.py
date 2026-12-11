"""add hotels, vehicles and their bookings

Revision ID: 0003
Revises: 0002
Create Date: 2026-12-11
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0003"
down_revision: Union[str, None] = "0002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "hotels",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("city", sa.String(100), nullable=False),
        sa.Column("area", sa.String(100), nullable=False),
        sa.Column("stars", sa.Integer(), nullable=False),
        sa.Column("amenities", sa.String(255), nullable=False),
        sa.Column("guests_per_room", sa.Integer(), nullable=False),
        sa.Column("price_per_night", sa.Integer(), nullable=False),
        sa.Column("total_rooms", sa.Integer(), nullable=False),
    )
    op.create_index("ix_hotels_city", "hotels", ["city"])

    op.create_table(
        "hotel_bookings",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("hotel_id", sa.Integer(), sa.ForeignKey("hotels.id"), nullable=False),
        sa.Column("guest_name", sa.String(100), nullable=False),
        sa.Column("guest_email", sa.String(255), nullable=False),
        sa.Column("check_in", sa.Date(), nullable=False),
        sa.Column("check_out", sa.Date(), nullable=False),
        sa.Column("rooms", sa.Integer(), nullable=False),
        sa.Column("guests", sa.Integer(), nullable=False),
        sa.Column("total_price", sa.Integer(), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_hotel_bookings_hotel_id", "hotel_bookings", ["hotel_id"])

    op.create_table(
        "vehicles",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("type", sa.String(10), nullable=False),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("category", sa.String(50), nullable=False),
        sa.Column("city", sa.String(100), nullable=False),
        sa.Column("seats", sa.Integer(), nullable=False),
        sa.Column("transmission", sa.String(20), nullable=False),
        sa.Column("fuel", sa.String(20), nullable=False),
        sa.Column("price_per_day", sa.Integer(), nullable=False),
        sa.Column("total_units", sa.Integer(), nullable=False),
    )
    op.create_index("ix_vehicles_city", "vehicles", ["city"])

    op.create_table(
        "vehicle_bookings",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("vehicle_id", sa.Integer(), sa.ForeignKey("vehicles.id"), nullable=False),
        sa.Column("customer_name", sa.String(100), nullable=False),
        sa.Column("customer_email", sa.String(255), nullable=False),
        sa.Column("licence_number", sa.String(20), nullable=False),
        sa.Column("pickup_date", sa.Date(), nullable=False),
        sa.Column("return_date", sa.Date(), nullable=False),
        sa.Column("total_price", sa.Integer(), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_vehicle_bookings_vehicle_id", "vehicle_bookings", ["vehicle_id"])


def downgrade() -> None:
    op.drop_table("vehicle_bookings")
    op.drop_table("vehicles")
    op.drop_table("hotel_bookings")
    op.drop_table("hotels")
