import { PrismaClient, QuestionType } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

const CONTENT_DIR = path.join(__dirname, '../../课程内容');

interface ModuleData {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  sort_order: number;
}

interface SessionData {
  index: number;
  module_id: string;
  title: string;
  subtitle: string;
  is_free: boolean;
}

interface SessionConfig {
  key_points: string[];
  difficulty: number;
  video_duration: number;
}

interface VideoConfig {
  storage_key: string;
  local_file: string;
}

function parseQuestionFile(content: string, sessionIndex: number, externalId: string): {
  type: QuestionType;
  stemHtml: string;
  optionsJson: Record<string, string> | null;
  answerJson: string | string[];
  explanationHtml: string | null;
  difficulty: number | null;
  tags: string[];
} {
  const lines = content.split('\n');
  const data: Record<string, string> = {};

  // 用于收集多行字段的内容
  let currentField: string | null = null;
  let multiLineContent: string[] = [];

  for (const line of lines) {
    const match = line.match(/^([A-Z_]+):\s*(.*)$/);
    if (match) {
      // 保存之前的多行字段
      if (currentField && multiLineContent.length > 0) {
        data[currentField] = multiLineContent.join('\n').trim();
      }

      currentField = match[1];
      multiLineContent = [match[2]];
    } else if (currentField && line.trim()) {
      // 继续收集多行内容（只对 STEM 和 EXPLANATION 有效）
      if (currentField === 'STEM' || currentField === 'EXPLANATION') {
        multiLineContent.push(line);
      }
    }
  }

  // 保存最后一个字段
  if (currentField && multiLineContent.length > 0) {
    data[currentField] = multiLineContent.join('\n').trim();
  }

  const type = data.TYPE as QuestionType;
  let optionsJson: Record<string, string> | null = null;
  let answerJson: string | string[];

  if (type === 'single_choice' || type === 'multiple_choice') {
    optionsJson = {};
    if (data.OPTION_A) optionsJson.A = data.OPTION_A;
    if (data.OPTION_B) optionsJson.B = data.OPTION_B;
    if (data.OPTION_C) optionsJson.C = data.OPTION_C;
    if (data.OPTION_D) optionsJson.D = data.OPTION_D;
  }

  if (type === 'multiple_choice') {
    answerJson = data.ANSWER.split(',').map((a) => a.trim());
  } else if (type === 'fill_blank' && data.ANSWER.includes('|')) {
    answerJson = data.ANSWER.split('|').map((a) => a.trim());
  } else {
    answerJson = data.ANSWER;
  }

  const difficulty = data.DIFFICULTY ? parseInt(data.DIFFICULTY, 10) : null;
  const tags = data.TAGS ? data.TAGS.split(',').map((t) => t.trim()) : [];

  // 处理 STEM 中的图片引用: ![alt](fig1) -> ![alt](/api/images/01/01_02_fig1.png)
  let stemHtml = data.STEM || '';
  stemHtml = stemHtml.replace(
    /!\[([^\]]*)\]\(fig(\d+)\)/g,
    (_, alt, figNum) => `![${alt}](/api/images/${String(sessionIndex).padStart(2, '0')}/${externalId}_fig${figNum}.png)`
  );

  // 处理 EXPLANATION 中的图片引用
  let explanationHtml = data.EXPLANATION || null;
  if (explanationHtml) {
    explanationHtml = explanationHtml.replace(
      /!\[([^\]]*)\]\(fig(\d+)\)/g,
      (_, alt, figNum) => `![${alt}](/api/images/${String(sessionIndex).padStart(2, '0')}/${externalId}_fig${figNum}.png)`
    );
  }

  return {
    type,
    stemHtml,
    optionsJson,
    answerJson,
    explanationHtml,
    difficulty,
    tags,
  };
}

async function main() {
  console.log('Seeding database...');

  // Clear existing data
  await prisma.userAnswer.deleteMany();
  await prisma.progress.deleteMany();
  await prisma.accessLog.deleteMany();
  await prisma.question.deleteMany();
  await prisma.session.deleteMany();
  await prisma.module.deleteMany();

  // Load modules
  const modulesPath = path.join(CONTENT_DIR, 'modules.json');
  const modulesData: ModuleData[] = JSON.parse(fs.readFileSync(modulesPath, 'utf-8'));

  const moduleIdMap: Record<string, string> = {};

  for (const mod of modulesData) {
    const created = await prisma.module.create({
      data: {
        name: mod.name,
        description: mod.description,
        icon: mod.icon,
        color: mod.color,
        sortOrder: mod.sort_order,
      },
    });
    moduleIdMap[mod.id] = created.id;
    console.log(`Created module: ${mod.name}`);
  }

  // Load sessions
  const sessionsPath = path.join(CONTENT_DIR, 'sessions.json');
  const sessionsData: SessionData[] = JSON.parse(fs.readFileSync(sessionsPath, 'utf-8'));

  for (const sess of sessionsData) {
    const sessionDir = path.join(CONTENT_DIR, 'sessions', String(sess.index).padStart(2, '0'));

    let sessionConfig: SessionConfig = {
      key_points: [],
      difficulty: 1,
      video_duration: 1800,
    };
    let videoConfig: VideoConfig | null = null;

    const sessionConfigPath = path.join(sessionDir, 'session.json');
    if (fs.existsSync(sessionConfigPath)) {
      sessionConfig = JSON.parse(fs.readFileSync(sessionConfigPath, 'utf-8'));
    }

    const videoConfigPath = path.join(sessionDir, 'video.json');
    if (fs.existsSync(videoConfigPath)) {
      videoConfig = JSON.parse(fs.readFileSync(videoConfigPath, 'utf-8'));
    }

    // 自动生成 videoStorageKey: videos/01_01.mp4, videos/01_02.mp4, ...
    const moduleIndex = '01'; // 目前只有一个模块
    const sessionIndex = String(sess.index).padStart(2, '0');
    const autoVideoKey = `videos/${moduleIndex}_${sessionIndex}.mp4`;

    const session = await prisma.session.create({
      data: {
        moduleId: moduleIdMap[sess.module_id],
        title: sess.title,
        subtitle: sess.subtitle,
        keyPoints: sessionConfig.key_points,
        videoStorageKey: videoConfig?.storage_key || autoVideoKey,
        videoDuration: sessionConfig.video_duration,
        difficulty: sessionConfig.difficulty,
        isFree: sess.is_free,
        sortOrder: sess.index,
      },
    });
    console.log(`Created session: ${sess.title}`);

    // Load questions
    const questionsDir = path.join(sessionDir, 'questions');
    if (fs.existsSync(questionsDir)) {
      const questionFiles = fs.readdirSync(questionsDir).filter((f) => f.endsWith('.txt'));
      questionFiles.sort();

      for (let i = 0; i < questionFiles.length; i++) {
        const questionFile = questionFiles[i];
        const questionPath = path.join(questionsDir, questionFile);
        const content = fs.readFileSync(questionPath, 'utf-8');
        const externalId = questionFile.replace('.txt', '');

        const questionData = parseQuestionFile(content, sess.index, externalId);

        await prisma.question.create({
          data: {
            sessionId: session.id,
            externalId,
            type: questionData.type,
            stemHtml: questionData.stemHtml,
            optionsJson: questionData.optionsJson ?? undefined,
            answerJson: questionData.answerJson,
            explanationHtml: questionData.explanationHtml,
            difficulty: questionData.difficulty,
            tags: questionData.tags,
            sortOrder: i + 1,
          },
        });
        console.log(`  Created question: ${externalId}`);
      }
    }
  }

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
