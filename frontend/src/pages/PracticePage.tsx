import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Card,
  Button,
  Space,
  Radio,
  Checkbox,
  Input,
  message,
  Progress,
  Tag,
  Divider,
  Result,
} from 'antd';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  BulbOutlined,
} from '@ant-design/icons';
import { coursesApi } from '../api/courses';
import type { Question, Session } from '../api/courses';
import MathText from '../components/MathText';

const { Title, Text, Paragraph } = Typography;

interface AnswerResult {
  isCorrect: boolean;
  correctAnswer: string | string[];
  explanation: string | null;
}

export default function PracticePage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, unknown>>({});
  const [results, setResults] = useState<Record<string, AnswerResult>>({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (sessionId) {
      loadData(sessionId);
    }
  }, [sessionId]);

  const loadData = async (id: string) => {
    try {
      const [sessionData, questionsData] = await Promise.all([
        coursesApi.getSession(id),
        coursesApi.getQuestionsBySession(id),
      ]);
      setSession(sessionData);
      setQuestions(questionsData);
    } catch (error) {
      message.error('加载习题失败');
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion ? userAnswers[currentQuestion.id] : undefined;
  const currentResult = currentQuestion ? results[currentQuestion.id] : undefined;

  const handleAnswerChange = (value: unknown) => {
    if (!currentQuestion || currentResult) return;
    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: value,
    }));
  };

  const handleSubmit = async () => {
    if (!currentQuestion || !currentAnswer) {
      message.warning('请先作答');
      return;
    }

    try {
      const result = await coursesApi.checkAnswer(currentQuestion.id, currentAnswer);
      setResults((prev) => ({
        ...prev,
        [currentQuestion.id]: result,
      }));
      setShowExplanation(true);
    } catch (error) {
      message.error('提交答案失败');
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowExplanation(false);
    } else {
      setCompleted(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setShowExplanation(!!results[questions[currentIndex - 1]?.id]);
    }
  };

  const getCorrectCount = () => {
    return Object.values(results).filter((r) => r.isCorrect).length;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Text>加载中...</Text>
      </div>
    );
  }

  if (completed) {
    const correctCount = getCorrectCount();
    const totalCount = questions.length;
    const score = Math.round((correctCount / totalCount) * 100);

    return (
      <div style={{ maxWidth: 600, margin: '0 auto', padding: 40 }}>
        <Result
          status={score >= 60 ? 'success' : 'warning'}
          title={`练习完成！得分：${score}分`}
          subTitle={`共 ${totalCount} 题，答对 ${correctCount} 题`}
          extra={[
            <Button key="back" onClick={() => navigate(`/courses`)}>
              返回课程
            </Button>,
            <Button key="retry" type="primary" onClick={() => {
              setUserAnswers({});
              setResults({});
              setCurrentIndex(0);
              setCompleted(false);
              setShowExplanation(false);
            }}>
              重新练习
            </Button>,
          ]}
        />
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Text type="secondary">暂无习题</Text>
        <div style={{ marginTop: 20 }}>
          <Button onClick={() => navigate('/courses')}>返回课程</Button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 20px' }}>
      {/* 顶部导航 */}
      <div style={{ marginBottom: 24 }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/courses')}
        >
          返回课程
        </Button>
        <Title level={4} style={{ marginTop: 16, marginBottom: 8 }}>
          {session?.title} - 课后练习
        </Title>
        <Progress
          percent={Math.round(((currentIndex + 1) / questions.length) * 100)}
          format={() => `${currentIndex + 1} / ${questions.length}`}
          strokeColor="#6366F1"
        />
      </div>

      {/* 题目卡片 */}
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* 题目标签 */}
          <Space>
            <Tag color="blue">
              {currentQuestion.type === 'single_choice' && '单选题'}
              {currentQuestion.type === 'multiple_choice' && '多选题'}
              {currentQuestion.type === 'fill_blank' && '填空题'}
            </Tag>
            {currentQuestion.difficulty && (
              <Tag color="orange">难度 {currentQuestion.difficulty}</Tag>
            )}
            {currentQuestion.tags?.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </Space>

          {/* 题干 */}
          <div style={{ fontSize: 16, lineHeight: 1.8 }}>
            <MathText text={currentQuestion.stemHtml} />
          </div>

          {/* 选项/输入区域 */}
          <div style={{ marginTop: 16 }}>
            {currentQuestion.type === 'single_choice' && currentQuestion.optionsJson && (
              <Radio.Group
                value={currentAnswer}
                onChange={(e) => handleAnswerChange(e.target.value)}
                disabled={!!currentResult}
                style={{ width: '100%' }}
              >
                <Space direction="vertical" style={{ width: '100%' }}>
                  {Object.entries(currentQuestion.optionsJson).map(([key, value]) => (
                    <Radio
                      key={key}
                      value={key}
                      style={{
                        padding: '12px 16px',
                        width: '100%',
                        border: '1px solid #f0f0f0',
                        borderRadius: 8,
                        background: currentResult
                          ? key === currentResult.correctAnswer
                            ? '#f6ffed'
                            : currentAnswer === key && !currentResult.isCorrect
                            ? '#fff2f0'
                            : '#fff'
                          : '#fff',
                      }}
                    >
                      <Space>
                        <Text strong>{key}.</Text>
                        <MathText text={value} />
                      </Space>
                    </Radio>
                  ))}
                </Space>
              </Radio.Group>
            )}

            {currentQuestion.type === 'multiple_choice' && currentQuestion.optionsJson && (
              <Checkbox.Group
                value={currentAnswer as string[] | undefined}
                onChange={(values) => handleAnswerChange(values)}
                disabled={!!currentResult}
                style={{ width: '100%' }}
              >
                <Space direction="vertical" style={{ width: '100%' }}>
                  {Object.entries(currentQuestion.optionsJson).map(([key, value]) => (
                    <Checkbox
                      key={key}
                      value={key}
                      style={{
                        padding: '12px 16px',
                        width: '100%',
                        border: '1px solid #f0f0f0',
                        borderRadius: 8,
                      }}
                    >
                      <Space>
                        <Text strong>{key}.</Text>
                        <MathText text={value} />
                      </Space>
                    </Checkbox>
                  ))}
                </Space>
              </Checkbox.Group>
            )}

            {currentQuestion.type === 'fill_blank' && (
              <Input
                placeholder="请输入答案"
                value={currentAnswer as string | undefined}
                onChange={(e) => handleAnswerChange(e.target.value)}
                disabled={!!currentResult}
                size="large"
                style={{ maxWidth: 300 }}
              />
            )}
          </div>

          {/* 结果显示 */}
          {currentResult && (
            <div
              style={{
                padding: 16,
                borderRadius: 8,
                background: currentResult.isCorrect ? '#f6ffed' : '#fff2f0',
                border: `1px solid ${currentResult.isCorrect ? '#b7eb8f' : '#ffccc7'}`,
              }}
            >
              <Space>
                {currentResult.isCorrect ? (
                  <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 20 }} />
                ) : (
                  <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 20 }} />
                )}
                <Text strong style={{ color: currentResult.isCorrect ? '#52c41a' : '#ff4d4f' }}>
                  {currentResult.isCorrect ? '回答正确！' : '回答错误'}
                </Text>
              </Space>
              {!currentResult.isCorrect && (
                <div style={{ marginTop: 8 }}>
                  <Text>正确答案：</Text>
                  <Text strong style={{ color: '#52c41a' }}>
                    {Array.isArray(currentResult.correctAnswer)
                      ? currentResult.correctAnswer.join(', ')
                      : currentResult.correctAnswer}
                  </Text>
                </div>
              )}
            </div>
          )}

          {/* 解析 */}
          {showExplanation && currentResult?.explanation && (
            <>
              <Divider />
              <div>
                <Space style={{ marginBottom: 8 }}>
                  <BulbOutlined style={{ color: '#faad14' }} />
                  <Text strong>解析</Text>
                </Space>
                <div style={{ padding: '12px 16px', background: '#fafafa', borderRadius: 8 }}>
                  <MathText text={currentResult.explanation} />
                </div>
              </div>
            </>
          )}

          {/* 操作按钮 */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={handlePrev}
              disabled={currentIndex === 0}
            >
              上一题
            </Button>
            <Space>
              {!currentResult && (
                <Button type="primary" onClick={handleSubmit} disabled={!currentAnswer}>
                  提交答案
                </Button>
              )}
              {currentResult && (
                <Button type="primary" icon={<ArrowRightOutlined />} onClick={handleNext}>
                  {currentIndex === questions.length - 1 ? '完成练习' : '下一题'}
                </Button>
              )}
            </Space>
          </div>
        </Space>
      </Card>
    </div>
  );
}
