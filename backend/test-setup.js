// Test script to verify Clerk setup
import "dotenv/config";

console.log("🔍 Checking Clerk Configuration...\n");

// Check environment variables
const requiredEnvVars = [
  "CLERK_PUBLISHABLE_KEY",
  "CLERK_SECRET_KEY",
  "DATABASE_URL",
  "TMDB_API_KEY",
];

let allEnvVarsPresent = true;

requiredEnvVars.forEach((envVar) => {
  if (process.env[envVar]) {
    console.log(`✅ ${envVar}: Set`);
  } else {
    console.log(`❌ ${envVar}: Missing`);
    allEnvVarsPresent = false;
  }
});

console.log("\n📋 Setup Status:");
if (allEnvVarsPresent) {
  console.log("✅ All required environment variables are set!");
  console.log("✅ You can now start your server with: npm run server");
} else {
  console.log("❌ Some environment variables are missing.");
  console.log(
    "📝 Please create a .env file in the backend directory with the required variables.",
  );
  console.log("📖 See CLERK_SETUP.md for detailed instructions.");
}

console.log("\n🔧 Next Steps:");
console.log("1. Make sure your .env file has the correct Clerk API keys");
console.log("2. Set up admin users in your Clerk dashboard");
console.log("3. Start the server: npm run server");
console.log("4. Test the admin endpoints");
