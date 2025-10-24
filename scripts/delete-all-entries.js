require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function deleteAllEntries() {
  try {
    const { error } = await supabase
      .from('waitlist')
      .delete()
      .not('id', 'is', null); // This will match all rows

    if (error) {
      console.error('Error deleting entries:', error);
      return;
    }

    console.log('Successfully deleted all entries from the waitlist');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit(0);
  }
}

deleteAllEntries();
