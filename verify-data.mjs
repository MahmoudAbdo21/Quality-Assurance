import pg from 'pg';

const { Client } = pg;

async function verify() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    
    const courses = await client.query('SELECT COUNT(*) as count FROM public.courses WHERE is_active = TRUE');
    const topics = await client.query('SELECT COUNT(*) as count FROM public.forum_topics');
    
    console.log('\n✅ DATABASE VERIFICATION:');
    console.log(`Active Courses: ${courses.rows[0].count} (Expected: 10)`);
    console.log(`Forum Topics: ${topics.rows[0].count} (Expected: ≥2)`);
    
    const courseList = await client.query('SELECT id, title, sort_order FROM public.courses WHERE is_active = TRUE ORDER BY sort_order LIMIT 3');
    console.log('\nSample Courses:');
    courseList.rows.forEach(r => console.log(`  - [${r.sort_order}] ${r.title}`));
    
    const topicList = await client.query('SELECT id, author, title FROM public.forum_topics ORDER BY created_at DESC LIMIT 2');
    console.log('\nForum Topics:');
    topicList.rows.forEach(r => console.log(`  - ${r.author}: ${r.title}`));
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

verify();
