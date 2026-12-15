'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Pattern from '../../interactive-demo-center/components/Pattern';
import SolutionCard from './SolutionCard';
import FilterPanel, { FilterState } from './FilterPanel';
import ComparisonTool from './ComparisonTool';
import PerformanceMetrics from './PerformanceMetrics';
import CodeSnippet from './CodeSnippet';
import SuccessStory from './SuccessStory';
import Icon from '@/components/ui/AppIcon';

interface Solution {
  id: number;
  title: string;
  category: string;
  description: string;

  complexity: string;
  implementationTime: string;
  industry: string[];
  metrics: {
    accuracy: string;
    performance: string;
    satisfaction: string;
  };
  features: string[];
}

interface SuccessStoryData {
  id: number;
  company: string;
  industry: string;

  challenge: string;
  solution: string;
  results: {
    metric: string;
    value: string;
    description: string;
  }[];
  testimonial: string;
  author: string;
  authorRole: string;
}

const mockSolutions: Solution[] = [
  {
    id: 1,
    title: 'Sentiment Analysis Engine',
    category: 'Natural Language Processing',
    description:
      'Advanced NLP model that analyzes customer feedback, social media posts, and reviews to extract sentiment, emotions, and key themes with industry-leading accuracy.',

    complexity: 'Intermediate',
    implementationTime: '2-3 weeks',
    industry: ['Retail', 'Finance', 'Technology'],
    metrics: {
      accuracy: '96%',
      performance: '150ms',
      satisfaction: '4.8/5',
    },
    features: [
      'Multi-language support for 25+ languages',
      'Real-time sentiment scoring and classification',
      'Emotion detection (joy, anger, sadness, surprise)',
      'Custom training on domain-specific data',
      'API integration with existing systems',
    ],
  },
  {
    id: 2,
    title: 'Object Detection System',
    category: 'Computer Vision',
    description:
      'State-of-the-art computer vision solution for real-time object detection, classification, and tracking in images and video streams with exceptional precision.',

    complexity: 'Advanced',
    implementationTime: '4-6 weeks',
    industry: ['Manufacturing', 'Retail', 'Healthcare'],
    metrics: {
      accuracy: '94%',
      performance: '45ms',
      satisfaction: '4.9/5',
    },
    features: [
      'Detect 80+ object categories out-of-the-box',
      'Custom object training capabilities',
      'Real-time video stream processing',
      'Bounding box and segmentation masks',
      'Edge device deployment support',
    ],
  },
  {
    id: 3,
    title: 'Demand Forecasting Model',
    category: 'Predictive Analytics',
    description:
      'Machine learning model that predicts future demand patterns based on historical data, seasonal trends, and external factors to optimize inventory and resource allocation.',

    complexity: 'Intermediate',
    implementationTime: '3-4 weeks',
    industry: ['Retail', 'Manufacturing', 'Finance'],
    metrics: {
      accuracy: '91%',
      performance: '200ms',
      satisfaction: '4.7/5',
    },
    features: [
      'Time series forecasting with ARIMA and LSTM',
      'Seasonal pattern recognition',
      'External factor integration (weather, events)',
      'Confidence interval predictions',
      'Automated model retraining',
    ],
  },
  {
    id: 4,
    title: 'Intelligent Process Automation',
    category: 'Automation',
    description:
      'AI-powered automation platform that streamlines repetitive business processes, reduces manual errors, and increases operational efficiency through smart decision-making.',

    complexity: 'Beginner',
    implementationTime: '1-2 weeks',
    industry: ['Finance', 'Healthcare', 'Technology'],
    metrics: {
      accuracy: '98%',
      performance: '80ms',
      satisfaction: '4.9/5',
    },
    features: [
      'Visual workflow designer',
      'Pre-built automation templates',
      'Document processing and data extraction',
      'Exception handling and human-in-the-loop',
      'Integration with 100+ business applications',
    ],
  },
  {
    id: 5,
    title: 'Personalized Recommendation Engine',
    category: 'Recommendation Systems',
    description:
      'Collaborative filtering and content-based recommendation system that delivers personalized product, content, and service suggestions to enhance user engagement and conversion.',

    complexity: 'Intermediate',
    implementationTime: '3-4 weeks',
    industry: ['Retail', 'Education', 'Technology'],
    metrics: {
      accuracy: '93%',
      performance: '120ms',
      satisfaction: '4.8/5',
    },
    features: [
      'Hybrid recommendation algorithms',
      'Real-time personalization',
      'A/B testing framework',
      'Cold-start problem handling',
      'Explainable recommendations',
    ],
  },
  {
    id: 6,
    title: 'Fraud Detection System',
    category: 'Predictive Analytics',
    description:
      'Advanced anomaly detection system that identifies fraudulent transactions, suspicious activities, and security threats in real-time using machine learning algorithms.',

    complexity: 'Advanced',
    implementationTime: '5-6 weeks',
    industry: ['Finance', 'Retail', 'Technology'],
    metrics: {
      accuracy: '97%',
      performance: '50ms',
      satisfaction: '4.9/5',
    },
    features: [
      'Real-time transaction monitoring',
      'Behavioral pattern analysis',
      'Multi-factor risk scoring',
      'Adaptive learning from new fraud patterns',
      'Low false-positive rate optimization',
    ],
  },
];

const mockSuccessStories: SuccessStoryData[] = [
  {
    id: 1,
    company: 'TechRetail Inc.',
    industry: 'E-commerce',

    challenge:
      'Customer churn rate was increasing due to poor product recommendations and generic shopping experiences. Manual analysis of customer preferences was time-consuming and ineffective.',
    solution:
      'Implemented our Personalized Recommendation Engine with real-time behavioral tracking and collaborative filtering to deliver tailored product suggestions across all touchpoints.',
    results: [
      { metric: 'Revenue', value: '+42%', description: 'Increase in sales' },
      { metric: 'Engagement', value: '+65%', description: 'Higher click-through' },
      { metric: 'Retention', value: '+38%', description: 'Customer retention' },
    ],

    testimonial:
      "The recommendation engine transformed our business. We're now delivering personalized experiences at scale, and our customers love it. The ROI was evident within the first quarter.",
    author: 'Sarah Johnson',
    authorRole: 'Chief Technology Officer',
  },
  {
    id: 2,
    company: 'FinSecure Bank',
    industry: 'Financial Services',

    challenge:
      "Rising fraud incidents were causing significant financial losses and damaging customer trust. Traditional rule-based systems couldn't keep pace with evolving fraud tactics.",
    solution:
      'Deployed our Fraud Detection System with real-time anomaly detection and adaptive learning capabilities to identify and prevent fraudulent transactions instantly.',
    results: [
      { metric: 'Fraud Loss', value: '-78%', description: 'Reduction in losses' },
      { metric: 'Detection', value: '99.2%', description: 'Fraud catch rate' },
      { metric: 'Response', value: '50ms', description: 'Average detection time' },
    ],

    testimonial:
      "This AI solution has been a game-changer for our security operations. We're catching fraud attempts we would have missed before, and our customers feel safer banking with us.",
    author: 'Michael Chen',
    authorRole: 'VP of Risk Management',
  },
  {
    id: 3,
    company: 'MediCare Plus',
    industry: 'Healthcare',

    challenge:
      'Manual processing of patient records and insurance claims was creating bottlenecks, leading to delayed treatments and frustrated patients. Staff was overwhelmed with paperwork.',
    solution:
      'Integrated our Intelligent Process Automation platform to automate document processing, data extraction, and claim validation with human oversight for complex cases.',
    results: [
      { metric: 'Processing', value: '-85%', description: 'Time reduction' },
      { metric: 'Accuracy', value: '98%', description: 'Data accuracy' },
      { metric: 'Satisfaction', value: '+56%', description: 'Patient satisfaction' },
    ],

    testimonial:
      'The automation solution freed up our staff to focus on patient care instead of paperwork. Processing times dropped dramatically, and our patients are happier than ever.',
    author: 'Dr. Emily Rodriguez',
    authorRole: 'Chief Medical Officer',
  },
];

export default function SolutionsInteractive() {
  const [filteredSolutions, setFilteredSolutions] = useState<Solution[]>(mockSolutions);
  const [selectedSolution, setSelectedSolution] = useState<Solution | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (selectedSolution) dialog.current?.showModal();
  }, [selectedSolution]);

  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);

  const handleFilterChange = useCallback((filters: FilterState) => {
    let filtered = [...mockSolutions];

    if (filters.category !== 'All') {
      filtered = filtered.filter((s) => s.category === filters.category);
    }

    if (filters.complexity !== 'All') {
      filtered = filtered.filter((s) => s.complexity === filters.complexity);
    }

    if (filters.industry !== 'All') {
      filtered = filtered.filter((s) => s.industry.includes(filters.industry));
    }

    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.title.toLowerCase().includes(query) ||
          s.description.toLowerCase().includes(query) ||
          s.category.toLowerCase().includes(query)
      );
    }

    setFilteredSolutions(filtered);
  }, []);

  const handleViewDetails = (id: number) => {
    const solution = mockSolutions.find((s) => s.id === id);
    if (solution) {
      setSelectedSolution(solution);
    }
  };

  const handleNextStory = () => {
    setCurrentStoryIndex((prev) => (prev + 1) % mockSuccessStories.length);
  };

  const handlePrevStory = () => {
    setCurrentStoryIndex(
      (prev) => (prev - 1 + mockSuccessStories.length) % mockSuccessStories.length
    );
  };

  const integrationCode = `// Illustrative example using a fictional SDK
import { AIClient } from '@example/sdk';

const client = new AIClient({
  apiKey: process.env.EXAMPLE_API_KEY,
  region: 'us-east-1'
});

// Example: Sentiment Analysis
const result = await client.nlp.analyzeSentiment({
  text: "Your customer feedback text here",
  language: "en"
});

console.log(result.sentiment); // positive, negative, neutral
console.log(result.score); // 0.0 to 1.0
console.log(result.emotions); // joy, anger, sadness, etc.`;

  return (
    <div className="min-h-screen bg-background">
      <div className="mm-container py-12 md:py-16">
        <div className="mb-10 max-w-3xl">
          <p className="mm-eyebrow">Learning library</p>
          <h1 className="mb-5 mt-4 font-serif text-[clamp(2.5rem,5.8vw,4.9rem)] font-normal leading-tight tracking-tight text-[#193e36]">
            AI solutions <em>showcase</em>
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-[#50665f]">
            Compare approaches to language, vision and prediction. The figures and case studies in
            this learning collection are illustrative examples.
          </p>
        </div>

        <div className="mb-8">
          <ComparisonTool solutions={mockSolutions} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-12">
          <div className="lg:col-span-1">
            <FilterPanel onFilterChange={handleFilterChange} />
          </div>

          <div className="lg:col-span-3">
            {filteredSolutions.length === 0 ? (
              <div className="bg-card border border-border rounded-lg p-12 text-center">
                <Icon
                  name="MagnifyingGlassIcon"
                  size={48}
                  className="text-muted-foreground mx-auto mb-4"
                />
                <h3 className="text-lg font-semibold text-card-foreground mb-2">
                  No solutions found
                </h3>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your filters or search query
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredSolutions.map((solution) => (
                  <SolutionCard
                    key={solution.id}
                    solution={solution}
                    onViewDetails={handleViewDetails}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mb-12">
          <PerformanceMetrics />
        </div>

        <div className="mb-12">
          <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
            <div>
              <h2 className="font-serif text-3xl font-normal tracking-tight text-[#193e36] mb-2">
                Integration Examples
              </h2>
              <p className="text-sm text-muted-foreground">
                Sample code illustrating a model request with a fictional SDK
              </p>
            </div>
          </div>
          <CodeSnippet
            title="Sentiment Analysis Integration"
            language="JavaScript"
            code={integrationCode}
          />
        </div>

        <div className="mb-12">
          <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
            <div>
              <h2 className="font-serif text-3xl font-normal tracking-tight text-[#193e36] mb-2">
                Sample case studies
              </h2>
              <p className="text-sm text-muted-foreground">Illustrative scenarios and outcomes</p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handlePrevStory}
                className="p-2 border border-border rounded-md hover:bg-muted transition-intelligent"
                aria-label="Previous story"
              >
                <Icon name="ChevronLeftIcon" size={20} />
              </button>
              <span className="text-sm text-muted-foreground">
                {currentStoryIndex + 1} / {mockSuccessStories.length}
              </span>
              <button
                onClick={handleNextStory}
                className="p-2 border border-border rounded-md hover:bg-muted transition-intelligent"
                aria-label="Next story"
              >
                <Icon name="ChevronRightIcon" size={20} />
              </button>
            </div>
          </div>
          <SuccessStory story={mockSuccessStories[currentStoryIndex]} />
        </div>

        <div className="bg-[#193e36] rounded-3xl p-8 md:p-12 text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-normal text-white mb-4">
            Explore the demo library
          </h2>
          <p className="text-[#e3ede1] mb-6 max-w-2xl mx-auto">
            Open the demo library for guided simulations or ask us about applying these
            technologies.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4">
            <a
              href="/interactive-demo-center"
              className="px-6 py-3 bg-white text-primary font-semibold rounded-full hover:shadow-brand-lg motion-safe:hover:-translate-y-0.5 transition-intelligent"
            >
              Explore demos
            </a>
            <a
              href="/contact"
              className="px-6 py-3 border-2 border-white text-white font-semibold rounded-full hover:bg-white hover:text-primary transition-intelligent"
            >
              Contact our team
            </a>
          </div>
        </div>
      </div>

      {selectedSolution && (
        <dialog
          ref={dialog}
          onCancel={() => setSelectedSolution(null)}
          aria-labelledby="solution-title"
          className="m-auto w-[calc(100%-32px)] max-w-2xl overflow-hidden rounded-3xl p-0 backdrop:bg-[#142f2a]/60"
        >
          <div className="bg-card rounded-3xl max-w-2xl w-full max-h-[86dvh] overflow-y-auto">
            <div className="sticky top-0 bg-card border-b border-border p-4 flex items-center justify-between">
              <h3 id="solution-title" className="font-serif text-2xl font-normal text-[#193e36]">
                {selectedSolution.title}
              </h3>
              <button
                aria-label="Close details"
                onClick={() => setSelectedSolution(null)}
                className="p-2 hover:bg-muted rounded-md transition-intelligent"
              >
                <Icon name="XMarkIcon" size={24} />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-6 h-36 overflow-hidden rounded-xl">
                <Pattern seed={selectedSolution.id} />
              </div>
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-card-foreground mb-2">Category</h4>
                  <p className="text-sm text-muted-foreground">{selectedSolution.category}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-card-foreground mb-2">Description</h4>
                  <p className="text-sm text-muted-foreground">{selectedSolution.description}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-card-foreground mb-2">Key Features</h4>
                  <ul className="space-y-2">
                    {selectedSolution.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start text-sm text-muted-foreground">
                        <Icon
                          name="CheckCircleIcon"
                          size={16}
                          className="text-success mr-2 mt-0.5 flex-shrink-0"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-semibold text-card-foreground mb-2">Complexity</h4>
                    <p className="text-sm text-muted-foreground">{selectedSolution.complexity}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-card-foreground mb-2">
                      Implementation
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {selectedSolution.implementationTime}
                    </p>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-card-foreground mb-2">Industries</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedSolution.industry.map((ind, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 text-xs bg-muted text-muted-foreground rounded-full"
                      >
                        {ind}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
