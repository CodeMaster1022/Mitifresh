-- Create policy to allow deletions
CREATE POLICY "Enable delete for all users" ON waitlist
    FOR DELETE USING (true);
