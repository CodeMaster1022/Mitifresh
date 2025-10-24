require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function addTestEntry() {
  try {
    const { data, error } = await supabase
      .from('waitlist')
      .insert([
        {
          first_name: 'Test',
          last_name: 'User',
          email: 'test@example.com',
          garden_size: 'Medium'
        }
      ])
      .select();

    if (error) {
      console.error('Error adding test entry:', error);
      return;
    }

    console.log('Successfully added test entry:', data);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit(0);
  }
}

addTestEntry();
