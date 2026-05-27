-- Memo 앱 테이블 (Memo 인터페이스 기준)
CREATE TABLE IF NOT EXISTS memos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_memos_category ON memos (category);
CREATE INDEX IF NOT EXISTS idx_memos_created_at ON memos (created_at DESC);

CREATE OR REPLACE FUNCTION update_memos_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS memos_updated_at ON memos;
CREATE TRIGGER memos_updated_at
  BEFORE UPDATE ON memos
  FOR EACH ROW
  EXECUTE FUNCTION update_memos_updated_at();

ALTER TABLE memos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access on memos"
  ON memos FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access on memos"
  ON memos FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update access on memos"
  ON memos FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access on memos"
  ON memos FOR DELETE
  USING (true);
