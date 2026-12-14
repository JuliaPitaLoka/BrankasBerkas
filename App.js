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
import { AuthProvider, useAuth } from './src/AuthContext';

const Stack = createNativeStackNavigator();

// Middleware auth: halaman berkas hanya ada kalau sudah login
function Halaman() {
  const { user } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <Stack.Screen name="FileList" component={FileListScreen} />
          <Stack.Screen name="AddFile" component={AddFileScreen} />
          <Stack.Screen name="Detail" component={DetailFileScreen} />
          <Stack.Screen name="Edit" component={EditFileScreen} />
          <Stack.Screen name="ConfirmDelete" component={ConfirmDelete} />
          <Stack.Screen name="Warning" component={WarningModal} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <FilesProvider>
        <NavigationContainer>
          <Halaman />
        </NavigationContainer>
      </FilesProvider>
    </AuthProvider>
  );
}
