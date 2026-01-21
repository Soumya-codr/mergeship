#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🚀 MergeShip Environment Setup\n');

const questions = [
  {
    key: 'NEXT_PUBLIC_SUPABASE_URL',
    question: 'Enter your Supabase Project URL (from Settings → API): ',
    placeholder: 'https://your-project-ref.supabase.co'
  },
  {
    key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    question: 'Enter your Supabase Anon Key (from Settings → API): ',
    placeholder: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  },
  {
    key: 'SUPABASE_SERVICE_ROLE_KEY',
    question: 'Enter your Supabase Service Role Key (from Settings → API): ',
    placeholder: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  },
  {
    key: 'GITHUB_APP_ID',
    question: 'Enter your GitHub App ID: ',
    placeholder: '123456'
  },
  {
    key: 'GITHUB_CLIENT_ID',
    question: 'Enter your GitHub App Client ID: ',
    placeholder: 'Iv1.abc123def456'
  },
  {
    key: 'GITHUB_CLIENT_SECRET',
    question: 'Enter your GitHub App Client Secret: ',
    placeholder: 'abc123def456...'
  }
];

const answers = {};

async function askQuestion(index) {
  if (index >= questions.length) {
    await handlePrivateKey();
    return;
  }

  const q = questions[index];
  rl.question(`${q.question}`, (answer) => {
    if (answer.trim()) {
      answers[q.key] = answer.trim();
    } else {
      console.log(`❌ ${q.key} is required!`);
      return askQuestion(index);
    }
    askQuestion(index + 1);
  });
}

async function handlePrivateKey() {
  console.log('\n📝 For GitHub Private Key:');
  console.log('1. Open your downloaded .pem file');
  console.log('2. Copy the entire content (including BEGIN/END lines)');
  console.log('3. Paste it below (press Enter twice when done):\n');

  let privateKey = '';
  let emptyLines = 0;

  rl.on('line', (line) => {
    if (line.trim() === '') {
      emptyLines++;
      if (emptyLines >= 2) {
        answers['GITHUB_PRIVATE_KEY'] = privateKey.trim();
        generateEnvFile();
        return;
      }
    } else {
      emptyLines = 0;
      privateKey += line + '\n';
    }
  });
}

function generateEnvFile() {
  const envContent = `# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=${answers.NEXT_PUBLIC_SUPABASE_URL}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${answers.NEXT_PUBLIC_SUPABASE_ANON_KEY}
SUPABASE_SERVICE_ROLE_KEY=${answers.SUPABASE_SERVICE_ROLE_KEY}

# GitHub App Configuration
GITHUB_APP_ID=${answers.GITHUB_APP_ID}
GITHUB_CLIENT_ID=${answers.GITHUB_CLIENT_ID}
GITHUB_CLIENT_SECRET=${answers.GITHUB_CLIENT_SECRET}
GITHUB_PRIVATE_KEY="${answers.GITHUB_PRIVATE_KEY}"
GITHUB_WEBHOOK_SECRET=mergeship-webhook-secret-2024

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=${generateRandomSecret()}

# Environment
NODE_ENV=development
`;

  fs.writeFileSync('.env.local', envContent);
  
  console.log('\n✅ Environment file created successfully!');
  console.log('📁 File: .env.local');
  console.log('\n🔄 Next steps:');
  console.log('1. Run: npm run dev');
  console.log('2. Go to: http://localhost:3000/auth/signin');
  console.log('3. Test GitHub sign-in');
  
  rl.close();
}

function generateRandomSecret() {
  return require('crypto').randomBytes(32).toString('hex');
}

// Start the setup
askQuestion(0);