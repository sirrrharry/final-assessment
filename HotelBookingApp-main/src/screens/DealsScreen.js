import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  Image, 
  StyleSheet, 
  ActivityIndicator, 
  TouchableOpacity,
  Alert 
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DealsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [savedDeals, setSavedDeals] = useState(new Set());

  useEffect(() => {
    fetchDeals();
    loadSavedDeals();
  }, []);

  const fetchDeals = async () => {
    try {
      const response = await axios.get('https://fakestoreapi.com/products');
      setProducts(response.data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const loadSavedDeals = async () => {
    try {
      const saved = await AsyncStorage.getItem('savedDeals');
      if (saved) {
        setSavedDeals(new Set(JSON.parse(saved)));
      }
    } catch (error) {
      console.log('Error loading saved deals:', error);
    }
  };

  const saveDeal = async (dealId) => {
    try {
      const newSavedDeals = new Set(savedDeals);
      
      if (newSavedDeals.has(dealId)) {
      
        newSavedDeals.delete(dealId);
        setSavedDeals(newSavedDeals);
        await AsyncStorage.setItem('savedDeals', JSON.stringify([...newSavedDeals]));
        Alert.alert('Removed', 'Deal removed from saved items');
      } else {
     
        newSavedDeals.add(dealId);
        setSavedDeals(newSavedDeals);
        await AsyncStorage.setItem('savedDeals', JSON.stringify([...newSavedDeals]));
        Alert.alert('Saved!', 'Deal added to your saved items');
      }
    } catch (error) {
      console.log('Error saving deal:', error);
      Alert.alert('Error', 'Failed to save deal');
    }
  };

  const isDealSaved = (dealId) => {
    return savedDeals.has(dealId);
  };

  const navigateToDealDetails = (deal) => {
   
    Alert.alert(
      'Deal Details',
      `${deal.title}\n\nPrice: $${deal.price}\n\n${deal.description}`,
      [
        { text: 'OK', style: 'default' },
        { 
          text: isDealSaved(deal.id) ? 'Remove from Saved' : 'Save Deal', 
          onPress: () => saveDeal(deal.id) 
        }
      ]
    );
  };

  const renderDealItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.dealCard} 
      activeOpacity={0.8}
      onPress={() => navigateToDealDetails(item)}
      onLongPress={() => saveDeal(item.id)}
    >
      <Image source={{ uri: item.image }} style={styles.dealImage} />
      
      
      <TouchableOpacity 
        style={styles.saveButton}
        onPress={() => saveDeal(item.id)}
        activeOpacity={0.7}
      >
        <Text style={styles.saveButtonIcon}>
          {isDealSaved(item.id) ? '❤️' : '🤍'}
        </Text>
      </TouchableOpacity>

      <View style={styles.dealInfo}>
        <Text style={styles.dealTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.dealCategory}>{item.category}</Text>
        <View style={styles.dealFooter}>
          <Text style={styles.dealPrice}>${item.price}</Text>
          <View style={styles.ratingContainer}>
            <Text style={styles.dealRating}>★ {item.rating?.rate}</Text>
          </View>
        </View>
        <Text style={styles.dealDescription} numberOfLines={2}>
          {item.description}
        </Text>
        
      
        {isDealSaved(item.id) && (
          <View style={styles.savedIndicator}>
            <Text style={styles.savedIndicatorText}>💾 Saved</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  const clearAllSaved = async () => {
    Alert.alert(
      'Clear All Saved',
      'Are you sure you want to remove all saved deals?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('savedDeals');
              setSavedDeals(new Set());
              Alert.alert('Cleared', 'All saved deals have been removed');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear saved deals');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FF385C" />
        <Text style={styles.loadingText}>Loading special deals...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Error loading deals</Text>
        <Text style={styles.errorSubtext}>Please check your connection and try again.</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchDeals}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Special Deals</Text>
        <Text style={styles.subtitle}>Exclusive offers just for you</Text>
        
        
        <View style={styles.savedCountContainer}>
          <Text style={styles.savedCountText}>
            📦 {savedDeals.size} deal{savedDeals.size !== 1 ? 's' : ''} saved
          </Text>
          {savedDeals.size > 0 && (
            <TouchableOpacity 
              style={styles.clearButton}
              onPress={clearAllSaved}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
      
      <FlatList
        data={products}
        renderItem={renderDealItem}
        keyExtractor={item => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  header: {
    padding: 24,
    paddingBottom: 16,
    backgroundColor: '#f8fafc',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  savedCountContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e8e8e8',
  },
  savedCountText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  clearButton: {
    backgroundColor: '#FF385C',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  errorText: {
    fontSize: 20,
    color: '#dc2626',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  retryButton: {
    backgroundColor: '#FF385C',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
    paddingBottom: 20,
  },
  dealCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { 
      width: 0, 
      height: 4 
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    position: 'relative',
  },
  dealImage: {
    width: 120,
    height: 140,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  saveButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 6,
    zIndex: 1,
  },
  saveButtonIcon: {
    fontSize: 16,
  },
  dealInfo: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  dealTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
    color: '#1a1a1a',
    lineHeight: 20,
    paddingRight: 30, // Space for save button
  },
  dealCategory: {
    fontSize: 12,
    color: '#FF385C',
    textTransform: 'capitalize',
    marginBottom: 12,
    fontWeight: '600',
    backgroundColor: '#FFF5F7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  dealFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dealPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF385C',
  },
  ratingContainer: {
    backgroundColor: '#FFF5F7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFE4E8',
  },
  dealRating: {
    fontSize: 14,
    color: '#FF385C',
    fontWeight: '700',
  },
  dealDescription: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  savedIndicator: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  savedIndicatorText: {
    fontSize: 10,
    color: '#166534',
    fontWeight: '600',
  },
});