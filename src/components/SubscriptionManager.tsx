import React, { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import * as Checkbox from '@radix-ui/react-checkbox';
import * as RadioGroup from '@radix-ui/react-radio-group';

// Demo data
const models = [
  { id: "modela", modelName: "Model A" },
  { id: "modelb", modelName: "Model B" },
  { id: "modelc", modelName: "Model C" },
];

const testItems = [
  { id: "test1", name: "Test Item 1" },
  { id: "test2", name: "Test Item 2" },
  { id: "test3", name: "Test Item 3" },
  { id: "test4", name: "Test Item 4" },
  { id: "test5", name: "Test Item 5" },
];

const conditions = {
  failOnly: "Fail Only",
  all: "All",
};

const getSubscriptions = {
  user: "User Subscription",
  mySubscription: [
    {
      modelId: "modela",
      tests: [
        {
          testId: "test1",
          failOnly: true,
          all: false,
        },
        {
          testId: "test2",
          failOnly: true,
          all: true,
        },
      ],
    },
    {
      modelId: "modelb",
      tests: [
        {
          testId: "test1",
          failOnly: true,
          all: false,
        },
        {
          testId: "test4",
          failOnly: false,
          all: true,
        },
      ],
    },
  ],
};

interface SubscriptionState {
  selectedModels: string[];
  selectedTests: { [modelId: string]: string[] };
  testConditions: { [modelId: string]: { [testId: string]: 'failOnly' | 'all' } };
}

const SubscriptionManager: React.FC = () => {
  const [subscriptionState, setSubscriptionState] = useState<SubscriptionState>({
    selectedModels: [],
    selectedTests: {},
    testConditions: {},
  });

  // Load initial data from getSubscriptions
  useEffect(() => {
    const initialState: SubscriptionState = {
      selectedModels: [],
      selectedTests: {},
      testConditions: {},
    };

    getSubscriptions.mySubscription.forEach((subscription) => {
      initialState.selectedModels.push(subscription.modelId);
      initialState.selectedTests[subscription.modelId] = subscription.tests.map(test => test.testId);
      initialState.testConditions[subscription.modelId] = {};
      
      subscription.tests.forEach((test) => {
        const condition = test.failOnly ? 'failOnly' : 'all';
        initialState.testConditions[subscription.modelId][test.testId] = condition;
      });
    });

    setSubscriptionState(initialState);
  }, []);

  const handleModelToggle = (modelId: string) => {
    setSubscriptionState(prev => {
      const isSelected = prev.selectedModels.includes(modelId);
      
      if (isSelected) {
        // Remove model and all its tests
        const newState = { ...prev };
        delete newState.selectedTests[modelId];
        delete newState.testConditions[modelId];
        newState.selectedModels = prev.selectedModels.filter(id => id !== modelId);
        return newState;
      } else {
        // Add model
        return {
          ...prev,
          selectedModels: [...prev.selectedModels, modelId],
          selectedTests: { ...prev.selectedTests, [modelId]: [] },
          testConditions: { ...prev.testConditions, [modelId]: {} },
        };
      }
    });
  };

  const handleTestToggle = (modelId: string, testId: string) => {
    setSubscriptionState(prev => {
      const modelTests = prev.selectedTests[modelId] || [];
      const isSelected = modelTests.includes(testId);
      
      if (isSelected) {
        // Remove test
        const newState = { ...prev };
        newState.selectedTests[modelId] = modelTests.filter(id => id !== testId);
        delete newState.testConditions[modelId][testId];
        return newState;
      } else {
        // Add test with default condition
        return {
          ...prev,
          selectedTests: {
            ...prev.selectedTests,
            [modelId]: [...modelTests, testId],
          },
          testConditions: {
            ...prev.testConditions,
            [modelId]: {
              ...prev.testConditions[modelId],
              [testId]: 'failOnly',
            },
          },
        };
      }
    });
  };

  const handleTestToggleForAllModels = (testId: string) => {
    subscriptionState.selectedModels.forEach(modelId => {
      handleTestToggle(modelId, testId);
    });
  };

  const handleConditionChange = (modelId: string, testId: string, condition: 'failOnly' | 'all') => {
    setSubscriptionState(prev => ({
      ...prev,
      testConditions: {
        ...prev.testConditions,
        [modelId]: {
          ...prev.testConditions[modelId],
          [testId]: condition,
        },
      },
    }));
  };

  const generatePostData = () => {
    const postData = {
      mySubscription: subscriptionState.selectedModels.map(modelId => ({
        modelId,
        tests: (subscriptionState.selectedTests[modelId] || []).map(testId => ({
          testId,
          failOnly: subscriptionState.testConditions[modelId]?.[testId] === 'failOnly',
          fail: subscriptionState.testConditions[modelId]?.[testId] === 'all',
        })),
      })),
    };
    
    return postData;
  };

  const handleSave = () => {
    const postData = generatePostData();
    console.log('Post Data:', JSON.stringify(postData, null, 2));
    alert('Data saved! Check console for details.');
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Subscription Manager
          </h1>
          <p className="text-gray-600">Manage your model subscriptions and test configurations</p>
        </div>
        
        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          {/* Selection Panel */}
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Models Section */}
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="text-base font-bold text-gray-800">Models</h3>
                  <p className="text-xs text-gray-500">Select models</p>
                </div>
                
                <div className="space-y-2">
                  {models.map((model) => (
                    <div key={model.id} className="group">
                      <label 
                        htmlFor={`model-${model.id}`}
                        className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-all duration-200"
                      >
                        <Checkbox.Root
                          id={`model-${model.id}`}
                          checked={subscriptionState.selectedModels.includes(model.id)}
                          onCheckedChange={() => handleModelToggle(model.id)}
                          className="w-5 h-5 border-2 border-gray-300 rounded-md data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 transition-colors"
                        >
                          <Checkbox.Indicator className="text-white flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </Checkbox.Indicator>
                        </Checkbox.Root>
                        <span className="ml-3 font-medium text-gray-700 group-hover:text-blue-700">
                          {model.modelName}
                        </span>
                        {subscriptionState.selectedModels.includes(model.id) && (
                          <div className="ml-auto w-2 h-2 bg-blue-600 rounded-full"></div>
                        )}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div className="hidden lg:flex items-center justify-center">
                <div className="w-px h-64 bg-gradient-to-b from-transparent via-gray-300 to-transparent"></div>
              </div>

              {/* Test Items Section */}
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="text-base font-bold text-gray-800">Test Items</h3>
                  <p className="text-xs text-gray-500">Choose tests</p>
                </div>
                
                <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                  {testItems.map((test) => (
                    <div key={test.id} className="group">
                      <label 
                        htmlFor={`test-${test.id}`}
                        className="flex items-center p-3 rounded-lg border border-gray-100 hover:border-green-200 hover:bg-green-50 cursor-pointer transition-all duration-200"
                      >
                        <Checkbox.Root
                          id={`test-${test.id}`}
                          checked={subscriptionState.selectedModels.some(modelId => 
                            subscriptionState.selectedTests[modelId]?.includes(test.id)
                          )}
                          onCheckedChange={() => handleTestToggleForAllModels(test.id)}
                          className="w-4 h-4 border-2 border-gray-300 rounded data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600 transition-colors"
                        >
                          <Checkbox.Indicator className="text-white flex items-center justify-center">
                            <Check className="w-2.5 h-2.5" />
                          </Checkbox.Indicator>
                        </Checkbox.Root>
                        <span className="ml-3 text-sm font-medium text-gray-700 group-hover:text-green-700">
                          {test.name}
                        </span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div className="hidden lg:flex items-center justify-center">
                <div className="w-px h-64 bg-gradient-to-b from-transparent via-gray-300 to-transparent"></div>
              </div>

              {/* Conditions Section */}
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="text-base font-bold text-gray-800">Conditions</h3>
                  <p className="text-xs text-gray-500">Set conditions</p>
                </div>
                
                <RadioGroup.Root
                  value={subscriptionState.selectedModels.length > 0 ? 
                    subscriptionState.testConditions[subscriptionState.selectedModels[0]]?.[subscriptionState.selectedTests[subscriptionState.selectedModels[0]]?.[0] || ''] || 'failOnly' : 'failOnly'
                  }
                  onValueChange={(value) => {
                    subscriptionState.selectedModels.forEach(modelId => {
                      (subscriptionState.selectedTests[modelId] || []).forEach(testId => {
                        handleConditionChange(modelId, testId, value as 'failOnly' | 'all');
                      });
                    });
                  }}
                  className="space-y-2"
                >
                  {Object.entries(conditions).map(([key, label]) => (
                    <div key={key} className="group">
                      <label 
                        htmlFor={`condition-${key}`}
                        className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 cursor-pointer transition-all duration-200"
                      >
                        <RadioGroup.Item
                          value={key}
                          id={`condition-${key}`}
                          className="w-5 h-5 border-2 border-gray-300 rounded-full data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600 transition-colors"
                        >
                          <RadioGroup.Indicator className="w-2 h-2 bg-white rounded-full flex items-center justify-center" />
                        </RadioGroup.Item>
                        <span className="ml-3 font-medium text-gray-700 group-hover:text-purple-700">
                          {label}
                        </span>
                      </label>
                    </div>
                  ))}
                </RadioGroup.Root>
              </div>
            </div>
          </div>

          {/* Selected Items Display */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-t border-gray-100">
            <div className="flex items-center mb-3">
              <h4 className="text-base font-bold text-gray-800">Current Selection</h4>
            </div>
            
            <div className="space-y-3">
              {subscriptionState.selectedModels.length === 0 ? (
                <div className="text-center py-4 text-gray-500">
                  <p className="text-sm">No models selected yet</p>
                </div>
              ) : (
                subscriptionState.selectedModels.map(modelId => {
                  const model = models.find(m => m.id === modelId);
                  const modelTests = subscriptionState.selectedTests[modelId] || [];
                  
                  return (
                    <div key={modelId} className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                          <span className="font-bold text-blue-600 text-lg">{model?.modelName}</span>
                        </div>
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                          {modelTests.length} test{modelTests.length !== 1 ? 's' : ''} selected
                        </span>
                      </div>
                      
                      {modelTests.length > 0 ? (
                        <div className="space-y-2">
                          <h5 className="text-xs font-semibold text-gray-600 mb-1">Test Items & Conditions:</h5>
                          <div className="grid grid-cols-1 gap-2">
                            {modelTests.map(testId => {
                              const test = testItems.find(t => t.id === testId);
                              const condition = subscriptionState.testConditions[modelId]?.[testId];
                              return (
                                <div key={testId} className="flex items-center justify-between p-2 bg-gray-50 rounded-md border border-gray-200">
                                  <div className="flex items-center">
                                    <span className="text-xs font-medium text-gray-700">{test?.name}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">
                                      {conditions[condition as keyof typeof conditions]}
                                    </span>
                                    <button
                                      onClick={() => handleTestToggle(modelId, testId)}
                                      className="text-red-400 hover:text-red-600 transition-colors text-xs"
                                      title="Remove test"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-3 text-gray-400">
                          <p className="text-xs italic">No tests selected for this model</p>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Save Button */}
          <div className="px-6 py-4 bg-white border-t border-gray-100">
            <div className="flex justify-end">
              <button
                onClick={handleSave}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg font-medium"
              >
                Save Subscription
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionManager;
