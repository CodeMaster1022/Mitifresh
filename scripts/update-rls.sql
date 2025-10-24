-- Enable RLS
ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON waitlist;
DROP POLICY IF EXISTS "Enable read access for all users" ON waitlist;

-- Create new policies
CREATE POLICY "Enable insert for all users" ON waitlist
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable read access for all users" ON waitlist
    FOR SELECT USING (true);
