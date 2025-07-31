import React, { useEffect, useState } from 'react';
import { Button, View, Text, StyleSheet, Alert } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';
// Complete the auth session
WebBrowser.maybeCompleteAuthSession();

// Type for user data
type UserInfo = {
  name: string;
  email: string;
  picture?: string;
  id?: string;
};

export default function App() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(false);

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: '377883091500-k75surkd13agdmol1iff0tm75u0uver6.apps.googleusercontent.com',
    webClientId: '377883091500-k75surkd13agdmol1iff0tm75u0uver6.apps.googleusercontent.com',
    redirectUri: 'https://auth.expo.io/@oshiiikaaa/auth-app',
    scopes: ['openid', 'profile', 'email'],
  });

    
   
 

  useEffect(() => {
    console.log(response)
    if (response?.type === 'success') {
      console.log("ok")
      const { authentication } = response;
      if (authentication?.accessToken) {
        fetchUserInfo((authentication as any).accessToken);
      }
    } else if (response?.type === 'error') {
      console.error('Auth error:', response.error);
      Alert.alert('Authentication Error', response.error?.message || 'Something went wrong');
    }
  }, [response]);

  const fetchUserInfo = async (token: string) => {
    try {
      setLoading(true);
      const response = await fetch(
        'https://www.googleapis.com/userinfo/v2/me',
        { 
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          } 
        }
      );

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

  return (
    <View style={styles.container}>
      {user ? (
        <View style={styles.userContainer}>
          <Text style={styles.title}>Welcome, {user.name}!</Text>
          <Text style={styles.email}>Email: {user.email}</Text>
          {user.id && <Text style={styles.info}>ID: {user.id}</Text>}
          <Button title="Sign Out" onPress={signOut} color="#dc3545" />
        </View>
      ) : (
        <View style={styles.signInContainer}>
          <Text style={styles.welcomeText}>Welcome to the App</Text>
          <Button
            title={loading ? "Signing in..." : "Sign in with Google"}
            onPress={() => promptAsync()}
            disabled={!request || loading}
          />
        </View>
      )}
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
});