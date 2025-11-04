import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image } from 'react-native';

const sampleHotels = [
  {
    id: '1',
    name: 'Luxury Beach Resort',
    location: 'Bali, Indonesia',
    rating: 4.8,
    price: 250,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&h=300&fit=crop',
    description: 'Beautiful beachfront resort with private pools and spa services.',
  },
  {
    id: '2',
    name: 'Mountain View Hotel',
    location: 'Swiss Alps, Switzerland',
    rating: 4.6,
    price: 180,
    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500&h=300&fit=crop',
    description: 'Cozy hotel with stunning mountain views and ski facilities.',
  },
  {
    id: '3',
    name: 'City Center Suites',
    location: 'New York, USA',
    rating: 4.4,
    price: 320,
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=500&h=300&fit=crop',
    description: 'Modern suites in the heart of the city with premium amenities.',
  },
  {
    id: '4',
    name: 'Tropical Paradise Resort',
    location: 'Maldives',
    rating: 4.9,
    price: 450,
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500&h=300&fit=crop',
    description: 'Overwater bungalows with crystal clear waters and luxury service.',
  },
  {
    id: '5',
    name: 'Historic Grand Hotel',
    location: 'Paris, France',
    rating: 4.7,
    price: 280,
    image: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=500&h=300&fit=crop',
    description: 'Classic Parisian hotel with historic charm and modern amenities.',
  },
  {
    id: '6',
    name: 'Desert Oasis Resort',
    location: 'Dubai, UAE',
    rating: 4.5,
    price: 380,
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=500&h=300&fit=crop',
    description: 'Luxury desert resort with world-class facilities and views.',
  },
];

export default function ExploreScreen({ navigation }) {
  const [hotels, setHotels] = useState(sampleHotels);
  const [sortBy, setSortBy] = useState('name');

  const sortedHotels = [...hotels].sort((a, b) => {
    if (sortBy === 'price') return a.price - b.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return a.name.localeCompare(b.name);
  });

  const renderHotelCard = ({ item }) => (
    <TouchableOpacity
      style={styles.hotelCard}
      onPress={() => navigation.navigate('HotelDetails', { hotel: item })}
      activeOpacity={0.8}
    >
      <Image source={{ uri: item.image }} style={styles.hotelImage} />
      <View style={styles.hotelInfo}>
        <Text style={styles.hotelName}>{item.name}</Text>
        <Text style={styles.hotelLocation}>📍 {item.location}</Text>
        <View style={styles.ratingContainer}>
          <View style={styles.ratingWrapper}>
            <Text style={styles.rating}>★ {item.rating}</Text>
          </View>
          <Text style={styles.price}>${item.price}/night</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Find Your Perfect Stay</Text>
        <Text style={styles.subtitle}>Discover amazing hotels worldwide</Text>
      </View>
      
      <View style={styles.filterContainer}>
        <Text style={styles.filterLabel}>Sort by:</Text>
        <TouchableOpacity 
          style={[styles.filterButton, sortBy === 'price' && styles.filterButtonActive]}
          onPress={() => setSortBy('price')}
        >
          <Text style={[styles.filterText, sortBy === 'price' && styles.filterTextActive]}>
            Price
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.filterButton, sortBy === 'rating' && styles.filterButtonActive]}
          onPress={() => setSortBy('rating')}
        >
          <Text style={[styles.filterText, sortBy === 'rating' && styles.filterTextActive]}>
            Rating
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.filterButton, sortBy === 'name' && styles.filterButtonActive]}
          onPress={() => setSortBy('name')}
        >
          <Text style={[styles.filterText, sortBy === 'name' && styles.filterTextActive]}>
            Name
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={sortedHotels}
        renderItem={renderHotelCard}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No hotels found</Text>
            <Text style={styles.emptySubtext}>Try adjusting your search criteria</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop: 40,
    fontFamily: 'poppins',
    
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
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 8,
    backgroundColor: '#f8fafc',
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e8',
  },
  filterLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 12,
    fontWeight: '500',
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  filterButtonActive: {
    backgroundColor: '#FF385C',
    borderColor: '#FF385C',
  },
  filterText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 14,
  },
  filterTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
    paddingBottom: 20,
  },
  hotelCard: {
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
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  hotelImage: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  hotelInfo: {
    padding: 20,
  },
  hotelName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 6,
    color: '#1a1a1a',
    lineHeight: 24,
  },
  hotelLocation: {
    fontSize: 15,
    color: '#666',
    marginBottom: 16,
    fontWeight: '500',
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingWrapper: {
    backgroundColor: '#FFF5F7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFE4E8',
  },
  rating: {
    fontSize: 15,
    color: '#FF385C',
    fontWeight: '700',
  },
  price: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FF385C',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});