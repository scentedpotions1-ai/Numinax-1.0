// Test API calculation for different users

const testUsers = [
  {
    name: 'Aslan Lodmell',
    birthDate: '2008-04-26',
    birthTime: '19:00',
    placeOfBirth: 'Miami, Florida, USA',
  },
  {
    name: 'Doug Lodmell',
    birthDate: '1968-08-07',
    birthTime: '18:30',
    placeOfBirth: 'Geneva, Switzerland',
  },
  {
    name: 'Jelani',
    birthDate: '1963-08-12',
    birthTime: '06:00',
    placeOfBirth: 'New York City, New York, USA',
  },
];

async function testCalculations() {
  console.log('Testing BaZi calculations for multiple users...\n');
  
  for (const user of testUsers) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Testing: ${user.name}`);
    console.log(`Birth: ${user.birthDate} at ${user.birthTime}, ${user.placeOfBirth}`);
    console.log('='.repeat(60));
    
    try {
      const response = await fetch('http://localhost:3001/api/bazi/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(user),
      });
      
      if (!response.ok) {
        console.error(`❌ API Error: ${response.status}`);
        const error = await response.json();
        console.error(error);
        continue;
      }
      
      const data = await response.json();
      const result = data.result;
      
      // Display key information
      console.log(`\n✅ Calculation successful`);
      console.log(`Day Pillar: ${result.chart.day.stem.chinese}${result.chart.day.branch.chinese}`);
      console.log(`Day Stem: ${result.chart.day.stem.chinese} (${result.chart.day.stem.element})`);
      console.log(`Day Branch: ${result.chart.day.branch.chinese} (${result.chart.day.branch.element})`);
      
    } catch (error) {
      console.error(`❌ Error:`, error.message);
    }
  }
  
  console.log(`\n${'='.repeat(60)}`);
  console.log('Testing complete');
  console.log('='.repeat(60));
}

testCalculations().catch(console.error);
