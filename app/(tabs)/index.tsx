import React, { useEffect, useState } from 'react';
import { Button, View, Text, StyleSheet, Alert, Image } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';


WebBrowser.maybeCompleteAuthSession();


type UserInfo = {
  name: string;
  email: string;
  picture?: string;
  id?: string;
};

const GOOGLE_CONFIG = {
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  scopes: ['openid', 'profile', 'email'],
  redirectUri: "com.oshiiikaaa.authapp://"
};

const API_ENDPOINTS = {
  userInfo: 'https://www.googleapis.com/userinfo/v2/me',
};


export default function App() {

  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(false);

  const [request, response, promptAsync] = Google.useAuthRequest(GOOGLE_CONFIG);

 


  useEffect(() => {
    handleAuthResponse();
  }, [response]);

  const handleAuthResponse = () => {
    if (response?.type === 'success') {
      console.log('Authentication successful');
      console.log('Redirect URL:', response.url);

      const { authentication } = response;
      if (authentication?.accessToken) {
        fetchUserInfo((authentication as any).accessToken);
      }
    } else if (response?.type === 'error') {
      console.error('Auth error:', response.error);
      Alert.alert(
        'Authentication Error', 
        response.error?.message || 'Something went wrong'
      );
    }
  };

  const fetchUserInfo = async (token: string) => {
    try {
      setLoading(true);
      
      const response = await fetch(API_ENDPOINTS.userInfo, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const userData: UserInfo = await response.json();
      setUser(userData);
      
    } catch (error) {
      console.error('Failed to fetch user info:', error);
      Alert.alert('Error', 'Failed to fetch user information');
    } finally {
      setLoading(false);
    }
  };

  const signOut = () => {
    setUser(null);
  };

  const handleSignIn = () => {
    promptAsync();
  };


   const renderUserProfile = () => (
    <View style={styles.userContainer}>
      {user!.picture && (
        <Image 
          source={{ uri: user!.picture }} 
          style={styles.profileImage}
          onError={(error) => console.log('Image load error:', error)}
        />
      )}
      <Text style={styles.title}>Welcome, {user!.name}!</Text>
      <Text style={styles.email}>Email: {user!.email}</Text>
      {user!.id && <Text style={styles.info}>ID: {user!.id}</Text>}
      <Button 
        title="Sign Out" 
        onPress={signOut} 
        color="#dc3545" 
      />
    </View>
  );

  const renderSignInForm = () => (
    <View style={styles.signInContainer}>
      <Text style={styles.welcomeText}>Welcome to the App</Text>
      <Button
        title={loading ? "Signing in..." : "Sign in with Google"}
        onPress={handleSignIn}
        disabled={!request || loading}
      />
    </View>
  );


  return (
    <View style={styles.container}>
      {user ? renderUserProfile() : renderSignInForm()}
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  userContainer: {
    alignItems: 'center',
  },
  signInContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  welcomeText: {
    fontSize: 18,
    marginBottom: 20,
    color: '#666',
  },
  email: {
    fontSize: 16,
    marginBottom: 10,
    color: '#666',
  },
  info: {
    fontSize: 14,
    marginBottom: 20,
    color: '#999',
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 20,
    borderWidth: 1
    
  },
});