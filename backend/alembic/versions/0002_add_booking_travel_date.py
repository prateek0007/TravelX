"""add travel_date to bookings

Revision ID: 0002
Revises: 0001
Create Date: 2026-12-10
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0002"
down_revision: Union[str, None] = "0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add it as optional first, fill in older bookings with the day they were
    # made, then make it required.
    op.add_column("bookings", sa.Column("travel_date", sa.Date(), nullable=True))
    op.execute("UPDATE bookings SET travel_date = CAST(created_at AS DATE)")
    op.alter_column("bookings", "travel_date", nullable=False)


def downgrade() -> None:
    op.drop_column("bookings", "travel_date")
