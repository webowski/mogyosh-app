-- Extract CommonBlockSettings into first-class columns for SQL filters.

ALTER TABLE public.blocks
	ADD COLUMN IF NOT EXISTS checkable boolean NOT NULL DEFAULT false,
	ADD COLUMN IF NOT EXISTS journaled boolean NOT NULL DEFAULT false,
	ADD COLUMN IF NOT EXISTS in_stats boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS blocks_task_id_checkable_idx
	ON public.blocks (task_id)
	WHERE checkable = true;

CREATE INDEX IF NOT EXISTS blocks_task_id_in_stats_idx
	ON public.blocks (task_id)
	WHERE in_stats = true;
