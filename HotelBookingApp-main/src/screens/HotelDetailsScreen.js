import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  Image, 
  ScrollView, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  Modal, 
  TextInput,
  SafeAreaView,
  ActivityIndicator
} from 'react-native';
import { auth } from '../../firebase';

const sampleReviews = [
  {
    id: '1',
    user: 'John Doe',
    rating: 5,
    text: 'Amazing hotel with great service! Will definitely come back.',
    date: '2024-01-15',
  },
  {
    id: '2',
    user: 'Jane Smith',
    rating: 4,
    text: 'Great location and comfortable rooms. Breakfast was excellent.',
    date: '2024-01-10',
  },
];

export default function HotelDetailsScreen({ route, navigation }) {
  const { hotel } = route.params;
  const [reviews, setReviews] = useState(sampleReviews);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, text: '' });
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState(false);

 
  const getCityName = () => {
    const location = hotel.location || '';
    return location.split(',')[0].trim();
  };

 
  useEffect(() => {
    fetchWeatherData();
  }, [hotel]);

  const fetchWeatherData = async () => {
    try {
      setWeatherLoading(true);
      setWeatherError(false);
      
      const cityName = getCityName();
      const apiKey = '87891ccc0d6c89704cf5e5409da3ccc6'; 
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=metric&appid=${apiKey}`
      );
      
      if (!response.ok) {
        throw new Error('Weather data not available');
      }
      
      const data = await response.json();
      
      setWeather({
        temperature: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        city: data.name,
        country: data.sys.country,
      });
      
    } catch (error) {
      console.log('Weather fetch error:', error);
      setWeatherError(true);
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleBookNow = () => {
    if (!auth.currentUser) {
      Alert.alert(
        'Sign In Required', 
        'Please sign in to make a booking.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Sign In', 
            onPress: () => navigation.navigate('Auth')
          }
        ]
      );
      return;
    }
    navigation.navigate('Booking', { hotel });
  };

  const handleAddReview = () => {
    if (!auth.currentUser) {
      Alert.alert(
        'Sign In Required', 
        'Please sign in to add a review.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Sign In', 
            onPress: () => navigation.navigate('Auth')
          }
        ]
      );
      return;
    }
    setShowReviewForm(true);
  };

  const submitReview = () => {
    if (!newReview.text.trim()) {
      Alert.alert('Error', 'Please enter your review text.');
      return;
    }

    const review = {
      id: Date.now().toString(),
      user: auth.currentUser.displayName || 'Anonymous',
      rating: newReview.rating,
      text: newReview.text,
      date: new Date().toISOString().split('T')[0],
    };

    setReviews([review, ...reviews]);
    setNewReview({ rating: 5, text: '' });
    setShowReviewForm(false);
    Alert.alert('Success', 'Thank you for your review!');
  };

  const renderStars = (rating) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  const getWeatherIcon = (iconCode) => {
    const iconMap = {
      '01d': '☀️',
      '01n': '🌙',
      '02d': '⛅',
      '02n': '☁️',
      '03d': '☁️',
      '03n': '☁️',
      '04d': '☁️',
      '04n': '☁️',
      '09d': '🌧️',
      '09n': '🌧️',
      '10d': '🌦️',
      '10n': '🌦️',
      '11d': '⛈️',
      '11n': '⛈️',
      '13d': '❄️',
      '13n': '❄️',
      '50d': '🌫️',
      '50n': '🌫️',
    };
    return iconMap[iconCode] || '🌤️';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={{ uri: hotel.image }} style={styles.hotelImage} />
        
        <View style={styles.content}>
          <Text style={styles.hotelName}>{hotel.name}</Text>
          <Text style={styles.location}>📍 {hotel.location}</Text>
          
          <View style={styles.ratingPriceContainer}>
            <View style={styles.ratingWrapper}>
              <Text style={styles.rating}>★ {hotel.rating}</Text>
            </View>
            <Text style={styles.price}>${hotel.price}/night</Text>
          </View>

       
          <View style={styles.weatherSection}>
            <Text style={styles.weatherTitle}>Current Weather</Text>
            
            {weatherLoading ? (
              <View style={styles.weatherLoading}>
                <ActivityIndicator size="small" color="#FF385C" />
                <Text style={styles.weatherLoadingText}>Loading weather...</Text>
              </View>
            ) : weatherError ? (
              <View style={styles.weatherError}>
                <Text style={styles.weatherErrorText}>🌤️ Weather data not available</Text>
                <TouchableOpacity 
                  style={styles.retryButton}
                  onPress={fetchWeatherData}
                >
                  <Text style={styles.retryButtonText}>Try Again</Text>
                </TouchableOpacity>
              </View>
            ) : weather ? (
              <View style={styles.weatherContent}>
                <View style={styles.weatherMain}>
                  <Text style={styles.weatherIcon}>
                    {getWeatherIcon(weather.icon)}
                  </Text>
                  <View style={styles.weatherTempContainer}>
                    <Text style={styles.weatherTemp}>{weather.temperature}°C</Text>
                    <Text style={styles.weatherFeelsLike}>
                      Feels like {weather.feelsLike}°C
                    </Text>
                  </View>
                </View>
                
                <Text style={styles.weatherDescription}>
                  {weather.description.charAt(0).toUpperCase() + weather.description.slice(1)}
                </Text>
                
                <View style={styles.weatherDetails}>
                  <View style={styles.weatherDetail}>
                    <Text style={styles.weatherDetailIcon}>💧</Text>
                    <Text style={styles.weatherDetailText}>{weather.humidity}%</Text>
                  </View>
                  <View style={styles.weatherDetail}>
                    <Text style={styles.weatherDetailIcon}>💨</Text>
                    <Text style={styles.weatherDetailText}>{weather.windSpeed} m/s</Text>
                  </View>
                </View>
                
                <Text style={styles.weatherLocation}>
                  {weather.city}, {weather.country}
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.description}>{hotel.description}</Text>

          <TouchableOpacity 
            style={styles.bookButton} 
            onPress={handleBookNow}
            activeOpacity={0.8}
          >
            <Text style={styles.bookButtonText}>Book Now</Text>
          </TouchableOpacity>

        
          <View style={styles.reviewsSection}>
            <View style={styles.reviewsHeader}>
              <Text style={styles.reviewsTitle}>Guest Reviews</Text>
              <TouchableOpacity 
                onPress={handleAddReview}
                style={styles.addReviewButton}
                activeOpacity={0.7}
              >
                <Text style={styles.addReviewButtonText}>Add Review</Text>
              </TouchableOpacity>
            </View>

            {reviews.length === 0 ? (
              <View style={styles.noReviewsContainer}>
                <Text style={styles.noReviews}>No reviews yet</Text>
                <Text style={styles.noReviewsSubtext}>Be the first to share your experience!</Text>
              </View>
            ) : (
              reviews.map(review => (
                <View key={review.id} style={styles.reviewItem}>
                  <View style={styles.reviewHeader}>
                    <Text style={styles.reviewUser}>{review.user}</Text>
                    <View style={styles.ratingWrapper}>
                      <Text style={styles.reviewRating}>{renderStars(review.rating)}</Text>
                    </View>
                  </View>
                  <Text style={styles.reviewText}>{review.text}</Text>
                  <Text style={styles.reviewDate}>{review.date}</Text>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      
      <Modal
        visible={showReviewForm}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Your Review</Text>
            
            <Text style={styles.ratingLabel}>Your Rating</Text>
            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map(star => (
                <TouchableOpacity
                  key={star}
                  onPress={() => setNewReview({...newReview, rating: star})}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.star, 
                    star <= newReview.rating ? styles.starSelected : styles.starUnselected
                  ]}>
                    ★
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Your Review</Text>
            <TextInput
              style={styles.reviewInput}
              placeholder="Share your experience with this hotel..."
              placeholderTextColor="#999"
              value={newReview.text}
              onChangeText={(text) => setNewReview({...newReview, text})}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowReviewForm(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.submitButton]}
                onPress={submitReview}
                activeOpacity={0.8}
              >
                <Text style={styles.submitButtonText}>Submit Review</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  hotelImage: {
    width: '100%',
    height: 300,
  },
  content: {
    padding: 24,
  },
  hotelName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1a1a1a',
    lineHeight: 32,
  },
  location: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    fontWeight: '500',
  },
  ratingPriceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  ratingWrapper: {
    backgroundColor: '#FFF5F7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFE4E8',
  },
  rating: {
    fontSize: 16,
    color: '#FF385C',
    fontWeight: '700',
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF385C',
  },
  weatherSection: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  weatherTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1a1a1a',
  },
  weatherLoading: {
    alignItems: 'center',
    padding: 20,
  },
  weatherLoadingText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
  },
  weatherError: {
    alignItems: 'center',
    padding: 10,
  },
  weatherErrorText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: '#FF385C',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  weatherContent: {
    alignItems: 'center',
  },
  weatherMain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  weatherIcon: {
    fontSize: 48,
    marginRight: 16,
  },
  weatherTempContainer: {
    alignItems: 'flex-start',
  },
  weatherTemp: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF385C',
    marginBottom: 4,
  },
  weatherFeelsLike: {
    fontSize: 14,
    color: '#666',
  },
  weatherDescription: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    marginBottom: 16,
    textTransform: 'capitalize',
  },
  weatherDetails: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 12,
    gap: 24,
  },
  weatherDetail: {
    alignItems: 'center',
  },
  weatherDetailIcon: {
    fontSize: 16,
    marginBottom: 4,
  },
  weatherDetailText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  weatherLocation: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#666',
    marginBottom: 32,
  },
  bookButton: {
    backgroundColor: '#FF385C',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 32,
    shadowColor: '#FF385C',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  reviewsSection: {
    borderTopWidth: 2,
    borderTopColor: '#f1f5f9',
    paddingTop: 24,
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  reviewsTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  addReviewButton: {
    backgroundColor: '#FF385C',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  addReviewButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  noReviewsContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noReviews: {
    fontSize: 18,
    color: '#666',
    fontWeight: '600',
    marginBottom: 8,
  },
  noReviewsSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  reviewItem: {
    backgroundColor: '#f8fafc',
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reviewUser: {
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontSize: 16,
    flex: 1,
  },
  reviewRating: {
    color: '#FF385C',
    fontSize: 14,
    fontWeight: '700',
  },
  reviewText: {
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
    fontSize: 14,
  },
  reviewDate: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
    color: '#1a1a1a',
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    justifyContent: 'center',
  },
  star: {
    fontSize: 32,
    marginHorizontal: 6,
  },
  starSelected: {
    color: '#FF385C',
  },
  starUnselected: {
    color: '#e8e8e8',
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  reviewInput: {
    borderWidth: 2,
    borderColor: '#e8e8e8',
    borderRadius: 12,
    padding: 16,
    textAlignVertical: 'top',
    marginBottom: 24,
    fontSize: 16,
    backgroundColor: '#f8f8f8',
    minHeight: 120,
    color: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f8f8f8',
    borderWidth: 2,
    borderColor: '#e8e8e8',
  },
  submitButton: {
    backgroundColor: '#FF385C',
    shadowColor: '#FF385C',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 16,
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});