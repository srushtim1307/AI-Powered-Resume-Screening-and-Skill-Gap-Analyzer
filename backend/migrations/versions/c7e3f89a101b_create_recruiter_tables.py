"""create recruiter portal tables: job_postings, screening_results, shortlists, recruiter_notes

Revision ID: c7e3f89a101b
Revises: 23b3105a28f6
Create Date: 2026-11-07 16:05:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'c7e3f89a101b'
down_revision: Union[str, Sequence[str], None] = '23b3105a28f6'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. job_postings table
    op.create_table(
        'job_postings',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('recruiter_id', sa.Integer(), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('location', sa.String(length=200), nullable=True),
        sa.Column('employment_type', sa.String(length=50), nullable=True),
        sa.Column('experience_level', sa.String(length=100), nullable=True),
        sa.Column('department', sa.String(length=100), nullable=True),
        sa.Column('required_skills', sa.JSON(), nullable=True),
        sa.Column('preferred_skills', sa.JSON(), nullable=True),
        sa.Column('min_match_score', sa.Float(), nullable=True, server_default='0.0'),
        sa.Column('status', sa.String(length=20), nullable=False, server_default='draft'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.CheckConstraint("status IN ('active', 'draft', 'closed')", name='check_job_status'),
        sa.ForeignKeyConstraint(['recruiter_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_job_postings_id'), 'job_postings', ['id'], unique=False)
    op.create_index(op.f('ix_job_postings_recruiter_id'), 'job_postings', ['recruiter_id'], unique=False)

    # 2. screening_results table
    op.create_table(
        'screening_results',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('job_id', sa.Integer(), nullable=False),
        sa.Column('candidate_id', sa.Integer(), nullable=False),
        sa.Column('resume_id', sa.Integer(), nullable=False),
        sa.Column('match_score', sa.Float(), nullable=False),
        sa.Column('matched_skills', sa.JSON(), nullable=True),
        sa.Column('missing_skills', sa.JSON(), nullable=True),
        sa.Column('result_json', sa.JSON(), nullable=True),
        sa.Column('screened_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['candidate_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['job_id'], ['job_postings.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['resume_id'], ['resumes.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('job_id', 'resume_id', name='uq_screening_job_resume')
    )
    op.create_index(op.f('ix_screening_results_candidate_id'), 'screening_results', ['candidate_id'], unique=False)
    op.create_index(op.f('ix_screening_results_id'), 'screening_results', ['id'], unique=False)
    op.create_index(op.f('ix_screening_results_job_id'), 'screening_results', ['job_id'], unique=False)
    op.create_index(op.f('ix_screening_results_resume_id'), 'screening_results', ['resume_id'], unique=False)

    # 3. shortlists table
    op.create_table(
        'shortlists',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('job_id', sa.Integer(), nullable=False),
        sa.Column('candidate_id', sa.Integer(), nullable=False),
        sa.Column('recruiter_id', sa.Integer(), nullable=False),
        sa.Column('status', sa.String(length=30), nullable=False, server_default='Shortlisted'),
        sa.Column('added_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['candidate_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['job_id'], ['job_postings.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['recruiter_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('job_id', 'candidate_id', name='uq_shortlist_job_candidate')
    )
    op.create_index(op.f('ix_shortlists_candidate_id'), 'shortlists', ['candidate_id'], unique=False)
    op.create_index(op.f('ix_shortlists_id'), 'shortlists', ['id'], unique=False)
    op.create_index(op.f('ix_shortlists_job_id'), 'shortlists', ['job_id'], unique=False)
    op.create_index(op.f('ix_shortlists_recruiter_id'), 'shortlists', ['recruiter_id'], unique=False)

    # 4. recruiter_notes table
    op.create_table(
        'recruiter_notes',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('shortlist_id', sa.Integer(), nullable=False),
        sa.Column('recruiter_id', sa.Integer(), nullable=False),
        sa.Column('text', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['recruiter_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['shortlist_id'], ['shortlists.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_recruiter_notes_id'), 'recruiter_notes', ['id'], unique=False)
    op.create_index(op.f('ix_recruiter_notes_recruiter_id'), 'recruiter_notes', ['recruiter_id'], unique=False)
    op.create_index(op.f('ix_recruiter_notes_shortlist_id'), 'recruiter_notes', ['shortlist_id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_recruiter_notes_shortlist_id'), table_name='recruiter_notes')
    op.drop_index(op.f('ix_recruiter_notes_recruiter_id'), table_name='recruiter_notes')
    op.drop_index(op.f('ix_recruiter_notes_id'), table_name='recruiter_notes')
    op.drop_table('recruiter_notes')

    op.drop_index(op.f('ix_shortlists_recruiter_id'), table_name='shortlists')
    op.drop_index(op.f('ix_shortlists_job_id'), table_name='shortlists')
    op.drop_index(op.f('ix_shortlists_id'), table_name='shortlists')
    op.drop_index(op.f('ix_shortlists_candidate_id'), table_name='shortlists')
    op.drop_table('shortlists')

    op.drop_index(op.f('ix_screening_results_resume_id'), table_name='screening_results')
    op.drop_index(op.f('ix_screening_results_job_id'), table_name='screening_results')
    op.drop_index(op.f('ix_screening_results_id'), table_name='screening_results')
    op.drop_index(op.f('ix_screening_results_candidate_id'), table_name='screening_results')
    op.drop_table('screening_results')

    op.drop_index(op.f('ix_job_postings_recruiter_id'), table_name='job_postings')
    op.drop_index(op.f('ix_job_postings_id'), table_name='job_postings')
    op.drop_table('job_postings')
