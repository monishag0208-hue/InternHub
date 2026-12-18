import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { theme } from './src/constants/theme';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { TasksProvider } from './src/context/TasksContext';
import LoadingView from './src/components/LoadingView';
import OnboardingScreen from './src/screens/OnboardingScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import TasksScreen from './src/screens/TasksScreen';
import TaskDetailsScreen from './src/screens/TaskDetailsScreen';
import SubmitWorkScreen from './src/screens/SubmitWorkScreen';
import AddTaskScreen from './src/screens/AddTaskScreen';
import UpdatesScreen from './src/screens/UpdatesScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SubmissionsScreen from './src/screens/SubmissionsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
  Dashboard: 'home',
  Tasks: 'list',
  Submissions: 'checkmark-done',
  AddTask: 'add-circle',
  Updates: 'megaphone',
  Profile: 'person',
};

const tabOptions = ({ route }: any) => ({
  headerShown: false,
  tabBarActiveTintColor: theme.colors.primary,
  tabBarIcon: ({ color, size }: any) => (
    <Ionicons name={icons[route.name]} size={size} color={color} />
  ),
});

function InternTabs() {
  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Tasks" component={TasksScreen} />
      <Tab.Screen name="Updates" component={UpdatesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function MentorTabs() {
  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="Submissions" component={SubmissionsScreen} />
      <Tab.Screen name="AddTask" component={AddTaskScreen} options={{ title: 'Add Task' }} />
      <Tab.Screen name="Tasks" component={TasksScreen} />
      <Tab.Screen name="Updates" component={UpdatesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { user, loading, onboarded } = useAuth();

  if (loading) return <LoadingView />;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!onboarded ? (
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      ) : !user ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Signup" component={SignupScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Main" component={user.role === 'Mentor' ? MentorTabs : InternTabs} />
          <Stack.Screen
            name="TaskDetails"
            component={TaskDetailsScreen}
            options={{ headerShown: true, title: 'Task Details' }}
          />
          <Stack.Screen
            name="SubmitWork"
            component={SubmitWorkScreen}
            options={{ headerShown: true, title: 'Submit Work' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <TasksProvider>
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        </TasksProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}