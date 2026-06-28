import React, { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import CalculatorButton from '../components/CalculatorButton';
import {
    calculatePercentage,
    canAddCharacter,
    evaluateExpression,
    formatDisplayValue,
    toggleSign,
} from '../utils/calculatorUtils';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface HistoryItem {
  expression: string;
  result: string;
}

export default function CalculatorScreen() {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [shouldResetDisplay, setShouldResetDisplay] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  
  const historyHeight = useSharedValue(0);
  const historyOpacity = useSharedValue(0);

  const animatedHistoryStyle = useAnimatedStyle(() => {
    return {
      height: historyHeight.value,
      opacity: historyOpacity.value,
    };
  });

  const toggleHistory = () => {
    if (showHistory) {
      historyHeight.value = withTiming(0);
      historyOpacity.value = withTiming(0);
      runOnJS(setShowHistory)(false);
    } else {
      historyHeight.value = withSpring(200);
      historyOpacity.value = withTiming(1);
      runOnJS(setShowHistory)(true);
    }
  };

  const handleNumberPress = (num: string) => {
    if (shouldResetDisplay) {
      setDisplay(num);
      setShouldResetDisplay(false);
    } else {
      if (display === '0' && num !== '.') {
        setDisplay(num);
      } else if (canAddCharacter(display, num)) {
        setDisplay(display + num);
      }
    }
  };

  const handleOperatorPress = (operator: string) => {
    setShouldResetDisplay(true);
    setExpression(display + ' ' + operator + ' ');
    setResult(null);
  };

  const handleEqualsPress = () => {
    const fullExpression = expression + display;
    const calculatedResult = evaluateExpression(fullExpression);
    setResult(calculatedResult);
    setDisplay(calculatedResult === 'Error' ? 'Error' : formatDisplayValue(calculatedResult));
    
    // Add to history if calculation was successful
    if (calculatedResult !== 'Error') {
      setHistory(prev => [{ expression: fullExpression, result: calculatedResult }, ...prev].slice(0, 10));
    }
    
    setExpression('');
    setShouldResetDisplay(true);
  };

  const handleClearPress = () => {
    setDisplay('0');
    setExpression('');
    setResult(null);
    setShouldResetDisplay(false);
  };

  const handleDeletePress = () => {
    if (display.length === 1 || display === 'Error') {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const handlePercentagePress = () => {
    const percentageResult = calculatePercentage(display);
    setDisplay(formatDisplayValue(percentageResult));
  };

  const handleToggleSignPress = () => {
    const toggledValue = toggleSign(display);
    setDisplay(formatDisplayValue(toggledValue));
  };

  const handleDecimalPress = () => {
    if (shouldResetDisplay) {
      setDisplay('0.');
      setShouldResetDisplay(false);
    } else if (canAddCharacter(display, '.')) {
      setDisplay(display + '.');
    }
  };

  const handleHistoryItemPress = (item: HistoryItem) => {
    setDisplay(formatDisplayValue(item.result));
    setExpression('');
    setResult(null);
    setShouldResetDisplay(true);
    toggleHistory();
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* History Toggle Button */}
      <View style={styles.headerContainer}>
        <AnimatedPressable onPress={toggleHistory} style={styles.historyButton}>
          <Text style={styles.historyButtonText}>
            {showHistory ? '▼ History' : '▲ History'}
          </Text>
        </AnimatedPressable>
        {history.length > 0 && showHistory && (
          <Pressable onPress={clearHistory} style={styles.clearHistoryButton}>
            <Text style={styles.clearHistoryText}>Clear</Text>
          </Pressable>
        )}
      </View>

      {/* History Panel */}
      <Animated.View style={[styles.historyContainer, animatedHistoryStyle]}>
        <ScrollView style={styles.historyScroll}>
          {history.length === 0 ? (
            <Text style={styles.emptyHistoryText}>No calculations yet</Text>
          ) : (
            history.map((item, index) => (
              <Pressable
                key={index}
                style={styles.historyItem}
                onPress={() => handleHistoryItemPress(item)}
              >
                <Text style={styles.historyExpression}>{item.expression}</Text>
                <Text style={styles.historyResult}>= {item.result}</Text>
              </Pressable>
            ))
          )}
        </ScrollView>
      </Animated.View>

      <View style={styles.displayContainer}>
        <Text style={styles.expressionText} numberOfLines={1}>
          {expression}
        </Text>
        <Text style={styles.displayText} numberOfLines={1} adjustsFontSizeToFit>
          {display}
        </Text>
        {result && result !== display && result !== 'Error' && (
          <Text style={styles.resultText} numberOfLines={1}>
            = {result}
          </Text>
        )}
      </View>

      <View style={styles.buttonContainer}>
        {/* Row 1 */}
        <View style={styles.row}>
          <CalculatorButton label="AC" onPress={handleClearPress} type="clear" />
          <CalculatorButton label="⌫" onPress={handleDeletePress} type="function" />
          <CalculatorButton label="%" onPress={handlePercentagePress} type="function" />
          <CalculatorButton label="÷" onPress={() => handleOperatorPress('÷')} type="operator" />
        </View>

        {/* Row 2 */}
        <View style={styles.row}>
          <CalculatorButton label="7" onPress={() => handleNumberPress('7')} type="number" />
          <CalculatorButton label="8" onPress={() => handleNumberPress('8')} type="number" />
          <CalculatorButton label="9" onPress={() => handleNumberPress('9')} type="number" />
          <CalculatorButton label="×" onPress={() => handleOperatorPress('×')} type="operator" />
        </View>

        {/* Row 3 */}
        <View style={styles.row}>
          <CalculatorButton label="4" onPress={() => handleNumberPress('4')} type="number" />
          <CalculatorButton label="5" onPress={() => handleNumberPress('5')} type="number" />
          <CalculatorButton label="6" onPress={() => handleNumberPress('6')} type="number" />
          <CalculatorButton label="-" onPress={() => handleOperatorPress('-')} type="operator" />
        </View>

        {/* Row 4 */}
        <View style={styles.row}>
          <CalculatorButton label="1" onPress={() => handleNumberPress('1')} type="number" />
          <CalculatorButton label="2" onPress={() => handleNumberPress('2')} type="number" />
          <CalculatorButton label="3" onPress={() => handleNumberPress('3')} type="number" />
          <CalculatorButton label="+" onPress={() => handleOperatorPress('+')} type="operator" />
        </View>

        {/* Row 5 */}
        <View style={styles.row}>
          <CalculatorButton label="±" onPress={handleToggleSignPress} type="function" />
          <CalculatorButton label="0" onPress={() => handleNumberPress('0')} type="number" />
          <CalculatorButton label="." onPress={handleDecimalPress} type="number" />
          <CalculatorButton label="=" onPress={handleEqualsPress} type="equals" />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    width: '100%',
  },
  historyButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  historyButtonText: {
    color: '#ff9f0a',
    fontSize: 16,
    fontWeight: '600',
  },
  clearHistoryButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  clearHistoryText: {
    color: '#888888',
    fontSize: 14,
  },
  historyContainer: {
    overflow: 'hidden',
    backgroundColor: '#1c1c1e',
    marginHorizontal: 20,
    borderRadius: 12,
    marginBottom: 10,
    width: '100%',
  },
  historyScroll: {
    flex: 1,
    padding: 15,
  },
  emptyHistoryText: {
    color: '#888888',
    fontSize: 16,
    textAlign: 'center',
    paddingVertical: 20,
  },
  historyItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2d2d2d',
  },
  historyExpression: {
    fontSize: 14,
    color: '#888888',
    marginBottom: 4,
  },
  historyResult: {
    fontSize: 20,
    color: '#ffffff',
    fontWeight: '500',
  },
  displayContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingHorizontal: 30,
    paddingBottom: 40,
    width: '100%',
  },
  expressionText: {
    fontSize: 28,
    color: '#888888',
    marginBottom: 12,
    fontWeight: '400',
  },
  displayText: {
    fontSize: 90,
    color: '#ffffff',
    fontWeight: '300',
    marginBottom: 8,
  },
  resultText: {
    fontSize: 36,
    color: '#888888',
    fontWeight: '400',
  },
  buttonContainer: {
    paddingHorizontal: 15,
    paddingBottom: 60,
    gap: 16,
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});
