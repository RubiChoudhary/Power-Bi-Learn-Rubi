import {
  AchievementRuleType,
  ChecklistSection,
  ContentStatus,
  DifficultyLevel,
  InterviewCategory,
  PracticeTrack,
  Prisma,
  PrismaClient,
} from "@prisma/client";
import { SUBJECTS } from "../src/data/subjects";
import { ALL_LESSONS } from "../src/data/lessons";
import { PRACTICE_CHALLENGES } from "../src/data/practiceChallenges";
import { ALL_INTERVIEW_ENTRIES } from "../src/data/interviewQuestions";
import { PORTFOLIO_PROJECTS } from "../src/data/projects";
import { ACHIEVEMENTS, DATA_FACTS } from "../src/data/factsAndAchievements";
import { makeLessonKey } from "../src/utils/formatters";
import type { PracticeChallenge } from "../src/utils/types";

const prisma = new PrismaClient();

function toJson(value: unknown): Prisma.InputJsonValue {
  return value as unknown as Prisma.InputJsonValue;
}

const TRACK_MAP: Record<PracticeChallenge["track"], PracticeTrack> = {
  Excel: PracticeTrack.EXCEL,
  SQL: PracticeTrack.SQL,
  Python: PracticeTrack.PYTHON,
  Statistics: PracticeTrack.STATISTICS,
  "Power BI": PracticeTrack.POWER_BI,
  DAX: PracticeTrack.DAX,
};

const ACHIEVEMENT_RULE_MAP: Record<
  string,
  {
    ruleType: AchievementRuleType;
    threshold: number;
    subjectSlug?: string;
    category: string;
    points: number;
    iconName: string;
  }
> = {
  "first-step": {
    ruleType: AchievementRuleType.COMPLETED_LESSONS,
    threshold: 1,
    category: "Lessons",
    points: 10,
    iconName: "award",
  },
  "momentum-5": {
    ruleType: AchievementRuleType.COMPLETED_LESSONS,
    threshold: 5,
    category: "Lessons",
    points: 25,
    iconName: "award",
  },
  "scholar-15": {
    ruleType: AchievementRuleType.COMPLETED_LESSONS,
    threshold: 15,
    category: "Lessons",
    points: 50,
    iconName: "award",
  },
  "quiz-ace": {
    ruleType: AchievementRuleType.PASSED_QUIZZES,
    threshold: 3,
    category: "Quizzes",
    points: 30,
    iconName: "check",
  },
  "practice-pro": {
    ruleType: AchievementRuleType.SOLVED_CHALLENGES,
    threshold: 3,
    category: "Practice",
    points: 30,
    iconName: "terminal",
  },
  "portfolio-builder": {
    ruleType: AchievementRuleType.COMPLETED_PROJECTS,
    threshold: 1,
    category: "Projects",
    points: 50,
    iconName: "briefcase",
  },
  "powerbi-explorer": {
    ruleType: AchievementRuleType.SUBJECT_LESSONS_COMPLETED,
    threshold: 3,
    subjectSlug: "power-bi,dax",
    category: "Subjects",
    points: 30,
    iconName: "bar-chart",
  },
  "sql-querier": {
    ruleType: AchievementRuleType.SUBJECT_LESSONS_COMPLETED,
    threshold: 3,
    subjectSlug: "sql",
    category: "Subjects",
    points: 30,
    iconName: "database",
  },
  "interview-ready": {
    ruleType: AchievementRuleType.PRACTICED_INTERVIEWS,
    threshold: 10,
    category: "Interviews",
    points: 40,
    iconName: "interview",
  },
};

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured in the environment.");
  }

  const now = new Date();
  console.log("Starting idempotent Skill Bloom curriculum seed...");

  // 1. Seed Subjects
  const subjectIdBySlug = new Map<string, string>();
  for (let i = 0; i < SUBJECTS.length; i++) {
    const sub = SUBJECTS[i];
    const saved = await prisma.subject.upsert({
      where: { slug: sub.id },
      update: {
        title: sub.title,
        shortTitle: sub.shortTitle,
        description: sub.description,
        levelRange: sub.levelRange,
        accentColor: sub.accentColor,
        bgTint: sub.bgTint,
        iconName: sub.iconName,
        outcomes: toJson(sub.outcomes),
        sortOrder: i + 1,
        status: ContentStatus.PUBLISHED,
      },
      create: {
        slug: sub.id,
        title: sub.title,
        shortTitle: sub.shortTitle,
        description: sub.description,
        levelRange: sub.levelRange,
        accentColor: sub.accentColor,
        bgTint: sub.bgTint,
        iconName: sub.iconName,
        outcomes: toJson(sub.outcomes),
        sortOrder: i + 1,
        status: ContentStatus.PUBLISHED,
        publishedAt: now,
      },
    });
    subjectIdBySlug.set(sub.id, saved.id);
  }

  // 2. Seed Lessons + Knowledge Check Quizzes
  const lessonIdByKey = new Map<string, string>();
  const subjectLessonOrder = new Map<string, number>();

  for (const lesson of ALL_LESSONS) {
    const dbSubjectId = subjectIdBySlug.get(lesson.subjectId);
    if (!dbSubjectId) {
      throw new Error(`Missing subject in DB for lesson ${lesson.id}: ${lesson.subjectId}`);
    }

    const nextOrder = (subjectLessonOrder.get(lesson.subjectId) ?? 0) + 1;
    subjectLessonOrder.set(lesson.subjectId, nextOrder);

    const savedLesson = await prisma.lesson.upsert({
      where: {
        subjectId_slug: {
          subjectId: dbSubjectId,
          slug: lesson.slug,
        },
      },
      update: {
        sourceId: lesson.id,
        title: lesson.title,
        level: lesson.level as DifficultyLevel,
        estimatedMinutes: lesson.estimatedMinutes,
        sortOrder: nextOrder,
        simpleIntro: lesson.simpleIntro,
        whyItMatters: lesson.whyItMatters,
        realLifeExample: toJson(lesson.realLifeExample),
        visual: toJson(lesson.visual),
        stepByStep: toJson(lesson.stepByStep),
        practicalExample: toJson(lesson.practicalExample),
        commonMistakes: toJson(lesson.commonMistakes),
        practiceExercise: toJson(lesson.practiceExercise),
        interactiveActivity: toJson(lesson.interactiveActivity),
        keyTakeaways: toJson(lesson.keyTakeaways),
        relatedSlugs: lesson.relatedSlugs
          ? toJson(lesson.relatedSlugs)
          : Prisma.JsonNull,
        status: ContentStatus.PUBLISHED,
      },
      create: {
        sourceId: lesson.id,
        subjectId: dbSubjectId,
        slug: lesson.slug,
        title: lesson.title,
        level: lesson.level as DifficultyLevel,
        estimatedMinutes: lesson.estimatedMinutes,
        sortOrder: nextOrder,
        simpleIntro: lesson.simpleIntro,
        whyItMatters: lesson.whyItMatters,
        realLifeExample: toJson(lesson.realLifeExample),
        visual: toJson(lesson.visual),
        stepByStep: toJson(lesson.stepByStep),
        practicalExample: toJson(lesson.practicalExample),
        commonMistakes: toJson(lesson.commonMistakes),
        practiceExercise: toJson(lesson.practiceExercise),
        interactiveActivity: toJson(lesson.interactiveActivity),
        keyTakeaways: toJson(lesson.keyTakeaways),
        relatedSlugs: lesson.relatedSlugs
          ? toJson(lesson.relatedSlugs)
          : Prisma.JsonNull,
        status: ContentStatus.PUBLISHED,
        publishedAt: now,
      },
    });

    lessonIdByKey.set(makeLessonKey(lesson.subjectId, lesson.slug), savedLesson.id);

    // Seed Lesson Quiz
    if (lesson.knowledgeCheck.length > 0) {
      const savedQuiz = await prisma.quiz.upsert({
        where: { lessonId: savedLesson.id },
        update: {
          title: `${lesson.title} – Knowledge Check`,
          passingScorePct: 60,
          status: ContentStatus.PUBLISHED,
        },
        create: {
          lessonId: savedLesson.id,
          title: `${lesson.title} – Knowledge Check`,
          passingScorePct: 60,
          status: ContentStatus.PUBLISHED,
        },
      });

      for (let qIdx = 0; qIdx < lesson.knowledgeCheck.length; qIdx++) {
        const q = lesson.knowledgeCheck[qIdx];
        const savedQuestion = await prisma.quizQuestion.upsert({
          where: {
            quizId_sourceId: {
              quizId: savedQuiz.id,
              sourceId: q.id,
            },
          },
          update: {
            prompt: q.question,
            explanation: q.explanation,
            sortOrder: qIdx + 1,
          },
          create: {
            quizId: savedQuiz.id,
            sourceId: q.id,
            prompt: q.question,
            explanation: q.explanation,
            sortOrder: qIdx + 1,
          },
        });

        for (let optIdx = 0; optIdx < q.options.length; optIdx++) {
          await prisma.quizOption.upsert({
            where: {
              questionId_sortOrder: {
                questionId: savedQuestion.id,
                sortOrder: optIdx + 1,
              },
            },
            update: {
              label: q.options[optIdx],
              isCorrect: optIdx === q.correctIndex,
            },
            create: {
              questionId: savedQuestion.id,
              label: q.options[optIdx],
              isCorrect: optIdx === q.correctIndex,
              sortOrder: optIdx + 1,
            },
          });
        }
      }
    }
  }

  // 3. Seed Practice Challenges
  for (let i = 0; i < PRACTICE_CHALLENGES.length; i++) {
    const ch = PRACTICE_CHALLENGES[i];
    await prisma.practiceChallenge.upsert({
      where: { slug: ch.id },
      update: {
        track: TRACK_MAP[ch.track],
        level: ch.level as DifficultyLevel,
        title: ch.title,
        scenario: ch.scenario,
        sampleTable: ch.sampleTable ? toJson(ch.sampleTable) : Prisma.JsonNull,
        prompt: ch.prompt,
        acceptedAnswers: toJson(ch.acceptedAnswers),
        placeholder: ch.placeholder,
        hint: ch.hint,
        solutionCode: ch.solutionCode,
        explanation: ch.explanation,
        sortOrder: i + 1,
        status: ContentStatus.PUBLISHED,
      },
      create: {
        slug: ch.id,
        track: TRACK_MAP[ch.track],
        level: ch.level as DifficultyLevel,
        title: ch.title,
        scenario: ch.scenario,
        sampleTable: ch.sampleTable ? toJson(ch.sampleTable) : Prisma.JsonNull,
        prompt: ch.prompt,
        acceptedAnswers: toJson(ch.acceptedAnswers),
        placeholder: ch.placeholder,
        hint: ch.hint,
        solutionCode: ch.solutionCode,
        explanation: ch.explanation,
        sortOrder: i + 1,
        status: ContentStatus.PUBLISHED,
      },
    });
  }

  // 4. Seed Interview Questions & Quick Check Options
  const lessonInterviewOrder = new Map<string, number>();
  for (const entry of ALL_INTERVIEW_ENTRIES) {
    const dbSubjectId = subjectIdBySlug.get(entry.subjectId);
    const dbLessonId = lessonIdByKey.get(entry.lessonKey);
    if (!dbSubjectId || !dbLessonId) {
      throw new Error(
        `Missing lesson/subject for interview question ${entry.question.id} (${entry.lessonKey})`
      );
    }

    const nextOrder = (lessonInterviewOrder.get(entry.lessonKey) ?? 0) + 1;
    lessonInterviewOrder.set(entry.lessonKey, nextOrder);

    const iq = entry.question;
    const savedIq = await prisma.interviewQuestion.upsert({
      where: { slug: iq.id },
      update: {
        subjectId: dbSubjectId,
        lessonId: dbLessonId,
        question: iq.question,
        difficulty: iq.difficulty as DifficultyLevel,
        category: iq.category as InterviewCategory,
        whatInterviewerLooksFor: iq.whatInterviewerLooksFor,
        sampleAnswer: iq.sampleAnswer,
        keyPoints: toJson(iq.keyPoints),
        followUpTip: iq.followUpTip ?? null,
        quickCheckPrompt: iq.quickCheck?.prompt ?? null,
        quickCheckExplanation: iq.quickCheck?.explanation ?? null,
        sortOrder: nextOrder,
        status: ContentStatus.PUBLISHED,
      },
      create: {
        slug: iq.id,
        subjectId: dbSubjectId,
        lessonId: dbLessonId,
        question: iq.question,
        difficulty: iq.difficulty as DifficultyLevel,
        category: iq.category as InterviewCategory,
        whatInterviewerLooksFor: iq.whatInterviewerLooksFor,
        sampleAnswer: iq.sampleAnswer,
        keyPoints: toJson(iq.keyPoints),
        followUpTip: iq.followUpTip ?? null,
        quickCheckPrompt: iq.quickCheck?.prompt ?? null,
        quickCheckExplanation: iq.quickCheck?.explanation ?? null,
        sortOrder: nextOrder,
        status: ContentStatus.PUBLISHED,
      },
    });

    if (iq.quickCheck) {
      for (let optIdx = 0; optIdx < iq.quickCheck.options.length; optIdx++) {
        await prisma.interviewOption.upsert({
          where: {
            questionId_sortOrder: {
              questionId: savedIq.id,
              sortOrder: optIdx + 1,
            },
          },
          update: {
            label: iq.quickCheck.options[optIdx],
            isCorrect: optIdx === iq.quickCheck.correctIndex,
          },
          create: {
            questionId: savedIq.id,
            label: iq.quickCheck.options[optIdx],
            isCorrect: optIdx === iq.quickCheck.correctIndex,
            sortOrder: optIdx + 1,
          },
        });
      }
    }
  }

  // 5. Seed Portfolio Projects & Checklist Items
  for (let i = 0; i < PORTFOLIO_PROJECTS.length; i++) {
    const proj = PORTFOLIO_PROJECTS[i];
    const savedProject = await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {
        title: proj.title,
        domain: proj.domain,
        level: proj.level as DifficultyLevel,
        duration: proj.duration,
        tools: toJson(proj.tools),
        businessProblem: proj.businessProblem,
        objective: proj.objective,
        datasetStructure: toJson(proj.datasetStructure),
        sampleCsvFilename: proj.sampleCsvFilename,
        sampleCsvContent: proj.sampleCsvContent,
        cleaningSteps: toJson(proj.cleaningSteps),
        analysisProcess: toJson(proj.analysisProcess),
        kpis: toJson(proj.kpis),
        dashboardRequirements: toJson(proj.dashboardRequirements),
        expectedInsights: toJson(proj.expectedInsights),
        presentationTips: toJson(proj.presentationTips),
        sortOrder: i + 1,
        status: ContentStatus.PUBLISHED,
      },
      create: {
        slug: proj.slug,
        title: proj.title,
        domain: proj.domain,
        level: proj.level as DifficultyLevel,
        duration: proj.duration,
        tools: toJson(proj.tools),
        businessProblem: proj.businessProblem,
        objective: proj.objective,
        datasetStructure: toJson(proj.datasetStructure),
        sampleCsvFilename: proj.sampleCsvFilename,
        sampleCsvContent: proj.sampleCsvContent,
        cleaningSteps: toJson(proj.cleaningSteps),
        analysisProcess: toJson(proj.analysisProcess),
        kpis: toJson(proj.kpis),
        dashboardRequirements: toJson(proj.dashboardRequirements),
        expectedInsights: toJson(proj.expectedInsights),
        presentationTips: toJson(proj.presentationTips),
        sortOrder: i + 1,
        status: ContentStatus.PUBLISHED,
      },
    });

    const checklistGroups: { section: ChecklistSection; items: string[] }[] = [
      { section: ChecklistSection.CLEANING, items: proj.cleaningSteps },
      { section: ChecklistSection.DASHBOARD, items: proj.dashboardRequirements },
      { section: ChecklistSection.PRESENTATION, items: proj.presentationTips },
    ];

    for (const group of checklistGroups) {
      for (let idx = 0; idx < group.items.length; idx++) {
        await prisma.projectChecklistItem.upsert({
          where: {
            projectId_section_sortOrder: {
              projectId: savedProject.id,
              section: group.section,
              sortOrder: idx + 1,
            },
          },
          update: {
            label: group.items[idx],
          },
          create: {
            projectId: savedProject.id,
            section: group.section,
            label: group.items[idx],
            sortOrder: idx + 1,
          },
        });
      }
    }
  }

  // 6. Seed Achievement Definitions
  for (let i = 0; i < ACHIEVEMENTS.length; i++) {
    const ach = ACHIEVEMENTS[i];
    const rule = ACHIEVEMENT_RULE_MAP[ach.id];
    if (!rule) {
      throw new Error(`Missing achievement rule mapping for ${ach.id}`);
    }
    await prisma.achievement.upsert({
      where: { slug: ach.id },
      update: {
        title: ach.title,
        description: ach.description,
        badgeColor: ach.badgeColor,
        iconName: rule.iconName,
        category: rule.category,
        criteriaText: ach.criteriaText,
        ruleType: rule.ruleType,
        threshold: rule.threshold,
        subjectSlug: rule.subjectSlug ?? null,
        points: rule.points,
        isActive: true,
        sortOrder: i + 1,
      },
      create: {
        slug: ach.id,
        title: ach.title,
        description: ach.description,
        badgeColor: ach.badgeColor,
        iconName: rule.iconName,
        category: rule.category,
        criteriaText: ach.criteriaText,
        ruleType: rule.ruleType,
        threshold: rule.threshold,
        subjectSlug: rule.subjectSlug ?? null,
        points: rule.points,
        isActive: true,
        sortOrder: i + 1,
      },
    });
  }

  // 7. Seed Rotating Data Facts in SystemSetting
  await prisma.systemSetting.upsert({
    where: { key: "data_facts" },
    update: { value: toJson(DATA_FACTS) },
    create: { key: "data_facts", value: toJson(DATA_FACTS) },
  });

  // 8. Validation Count Summary
  const [
    subjectCount,
    lessonCount,
    quizCount,
    quizQuestionCount,
    practiceCount,
    interviewCount,
    interviewOptionCount,
    projectCount,
    checklistCount,
    achievementCount,
  ] = await Promise.all([
    prisma.subject.count(),
    prisma.lesson.count(),
    prisma.quiz.count(),
    prisma.quizQuestion.count(),
    prisma.practiceChallenge.count(),
    prisma.interviewQuestion.count(),
    prisma.interviewOption.count(),
    prisma.project.count(),
    prisma.projectChecklistItem.count(),
    prisma.achievement.count(),
  ]);

  console.log("Seed completed successfully. Database totals:");
  console.table({
    subjects: subjectCount,
    lessons: lessonCount,
    quizzes: quizCount,
    quizQuestions: quizQuestionCount,
    practiceChallenges: practiceCount,
    interviewQuestions: interviewCount,
    interviewQuickCheckOptions: interviewOptionCount,
    projects: projectCount,
    projectChecklistItems: checklistCount,
    achievements: achievementCount,
  });
}

main()
  .catch((err) => {
    console.error("Seed failed:", err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
