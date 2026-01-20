import "dotenv/config";
import { PrismaClient } from "./generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

// Sample images from Unsplash (free to use)
const sampleImages = {
  books: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=400&fit=crop",
  marathon: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=400&h=400&fit=crop",
  meditation: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400&h=400&fit=crop",
  promotion: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=400&h=400&fit=crop",
  swimming: "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=400&h=400&fit=crop",
  photography: "https://images.unsplash.com/photo-1502982720700-bfff97f2ecac?w=400&h=400&fit=crop",
  garden: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=400&fit=crop",
  healthy: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&h=400&fit=crop",
};

const sampleGoals = [
  { position: 0, title: "Read 12 books", description: "One book per month", progress: 100, isCompleted: true, imageUrl: sampleImages.books, iconName: "book" },
  { position: 1, title: "Learn Spanish", description: "Complete Duolingo course", progress: 65 },
  { position: 2, title: "Run a marathon", description: "Train and complete 42km", progress: 100, isCompleted: true, imageUrl: sampleImages.marathon, iconName: "trophy" },
  { position: 3, title: "Save $10,000", description: "Emergency fund goal", progress: 80 },
  { position: 4, title: "Learn guitar", description: "Play 5 songs fluently", progress: 40 },
  { position: 5, title: "Meditate daily", description: "10 min morning meditation", progress: 100, isCompleted: true, imageUrl: sampleImages.meditation, iconName: "sparkles" },
  { position: 6, title: "Cook 50 new recipes", description: "Expand cooking skills", progress: 56 },
  { position: 7, title: "Visit 3 countries", description: "Travel more this year", progress: 33 },
  { position: 8, title: "Get promoted", description: "Advance career", progress: 100, isCompleted: true, imageUrl: sampleImages.promotion, iconName: "crown" },
  { position: 9, title: "Write a blog", description: "Publish 24 articles", progress: 25 },
  { position: 10, title: "Lose 20 lbs", description: "Get healthier", progress: 70 },
  { position: 11, title: "Learn to swim", description: "Swim 1km without stopping", progress: 100, isCompleted: true, imageUrl: sampleImages.swimming, iconName: "medal" },
  { position: 12, title: "Start a side project", description: "Build an app", progress: 45 },
  { position: 13, title: "Volunteer monthly", description: "Give back to community", progress: 83 },
  { position: 14, title: "Take a photography class", description: "Improve skills", progress: 100, isCompleted: true, imageUrl: sampleImages.photography, iconName: "camera" },
  { position: 15, title: "Read news less", description: "Reduce doomscrolling", progress: 50 },
  { position: 16, title: "Call parents weekly", description: "Stay connected", progress: 90 },
  { position: 17, title: "Declutter home", description: "Minimalist lifestyle", progress: 60 },
  { position: 18, title: "Learn chess", description: "Reach 1200 rating", progress: 35 },
  { position: 19, title: "Plant a garden", description: "Grow vegetables", progress: 100, isCompleted: true, imageUrl: sampleImages.garden, iconName: "flame" },
  { position: 20, title: "Do 100 pushups", description: "Build strength", progress: 75 },
  { position: 21, title: "Wake up at 6am", description: "Morning routine", progress: 55 },
  { position: 22, title: "No sugar for a month", description: "Healthy eating", progress: 100, isCompleted: true, imageUrl: sampleImages.healthy, iconName: "heart" },
  { position: 23, title: "Learn investing", description: "Build portfolio", progress: 40 },
  { position: 24, title: "Take a solo trip", description: "Self-discovery journey", progress: 0 },
];

const reflections = [
  { obstacles: "Hard to find time with busy schedule", victories: "Discovered audiobooks for commute time", notes: "Favorite book was Atomic Habits" },
  { obstacles: "Initial training was painful", victories: "Finished in under 4 hours!", notes: "Already signed up for next year" },
  { obstacles: "Forgetting to do it some mornings", victories: "Feel much calmer and focused now", notes: "Using Headspace app" },
  { obstacles: "Office politics were challenging", victories: "Got 15% raise with the promotion", notes: "Hard work paid off" },
  { obstacles: "Fear of water was real", victories: "Can now swim confidently in any pool", notes: "Considering triathlon next" },
  { obstacles: "Expensive equipment at first", victories: "Won local photo contest!", notes: "Specializing in landscape photography" },
  { obstacles: "Soil quality issues initially", victories: "Harvested tomatoes, peppers, and herbs", notes: "Planning to expand next year" },
  { obstacles: "Cravings were intense first week", victories: "Lost 5 lbs and feel more energetic", notes: "Will do quarterly sugar detox" },
];

async function main() {
  console.log("Seeding database...");

  // Find a user or create a demo one
  let user = await prisma.user.findFirst();

  if (!user) {
    console.log("No user found. Creating demo user...");
    user = await prisma.user.create({
      data: {
        email: "demo@example.com",
        name: "Demo User",
      },
    });
  }

  console.log(`Using user: ${user.email}`);

  const year = new Date().getFullYear();

  // Delete existing board for this user/year
  await prisma.board.deleteMany({
    where: {
      userId: user.id,
      year,
    },
  });

  // Create board with goals
  const board = await prisma.board.create({
    data: {
      userId: user.id,
      year,
      title: `My ${year} Goals`,
      gridSize: 5,
      goals: {
        create: sampleGoals.map((goal) => ({
          position: goal.position,
          title: goal.title,
          description: goal.description,
          progress: goal.progress,
          isCompleted: goal.isCompleted ?? false,
          completedAt: goal.isCompleted ? new Date() : null,
          iconName: goal.iconName || null,
          imageUrl: goal.imageUrl || null,
        })),
      },
    },
    include: {
      goals: true,
    },
  });

  console.log(`Created board with ${board.goals.length} goals`);

  // Add reflections to completed goals
  const completedGoals = board.goals.filter((g) => g.isCompleted);
  for (let i = 0; i < completedGoals.length; i++) {
    const goal = completedGoals[i];
    const reflection = reflections[i % reflections.length];

    await prisma.reflection.create({
      data: {
        goalId: goal.id,
        obstacles: reflection.obstacles,
        victories: reflection.victories,
        notes: reflection.notes,
      },
    });
  }

  console.log(`Added reflections to ${completedGoals.length} completed goals`);
  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
