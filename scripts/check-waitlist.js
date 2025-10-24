require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkWaitlist() {
  try {
    const { data, error } = await supabase
      .from('waitlist')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching waitlist:', error);
      return;
    }

    if (data.length === 0) {
      console.log('No entries found in the waitlist.');
      return;
    }

    console.log('\nWaitlist Entries:');
    console.log('================\n');
    
    data.forEach((entry, index) => {
      console.log(`Entry ${index + 1}:`);
      console.log(`Name: ${entry.first_name} ${entry.last_name}`);
      console.log(`Email: ${entry.email}`);
      console.log(`Garden Size: ${entry.garden_size}`);
      console.log(`Created: ${new Date(entry.created_at).toLocaleString()}`);
      console.log('----------------\n');
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit(0);
  }
}

checkWaitlist();
