const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkWaitlistEntry() {
    try {
        // Get the most recent entry
        const latestEntry = await prisma.waitlist.findFirst({
            orderBy: {
                createdAt: 'desc'
            }
        });

        console.log('Latest Waitlist Entry:');
        console.log('---------------------');
        if (latestEntry) {
            console.log(`ID: ${latestEntry.id}`);
            console.log(`Name: ${latestEntry.firstName} ${latestEntry.lastName}`);
            console.log(`Email: ${latestEntry.email}`);
            console.log(`Garden Size: ${latestEntry.gardenSize}`);
            console.log(`Status: ${latestEntry.status}`);
            console.log(`Created At: ${latestEntry.createdAt}`);
        } else {
            console.log('No entries found in the waitlist');
        }

        // Get total count of entries
        const totalEntries = await prisma.waitlist.count();
        console.log('\nTotal entries in waitlist:', totalEntries);

    } catch (error) {
        console.error('Error checking waitlist entry:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkWaitlistEntry();
