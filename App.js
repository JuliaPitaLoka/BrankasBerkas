import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './src/screens/Login';
import RegisterScreen from './src/screens/RegisterScreen';
import FileListScreen from './src/screens/FileListScreen';
import AddFileScreen from './src/screens/AddFileScreen';
import DetailFileScreen from './src/screens/DetailFileScreen';
import EditFileScreen from './src/screens/EditFileScreen';
import ConfirmDelete from './src/components/ConfirmDelete';
import WarningModal from './src/components/WarningModal';
import { FilesProvider } from './src/FilesContext';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <FilesProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="FileList" component={FileListScreen} />
          <Stack.Screen name="AddFile" component={AddFileScreen} />
          <Stack.Screen name="Detail" component={DetailFileScreen} />
          <Stack.Screen name="Edit" component={EditFileScreen} />
          <Stack.Screen name="ConfirmDelete" component={ConfirmDelete} />
          <Stack.Screen name="Warning" component={WarningModal} />
        </Stack.Navigator>
      </NavigationContainer>
    </FilesProvider>
  );
}