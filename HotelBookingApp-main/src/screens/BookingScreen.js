import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  ScrollView,
  ActivityIndicator 
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { auth, db } from '../../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function BookingScreen({ route, navigation }) {
  const { hotel } = route.params;
  const [checkIn, setCheckIn] = useState(new Date());
  const [checkOut, setCheckOut] = useState(new Date(Date.now() + 86400000));
  const [guests, setGuests] = useState(1);
  const [rooms, setRooms] = useState(1);
  const [showDatePicker, setShowDatePicker] = useState({ in: false, out: false });
  const [loading, setLoading] = useState(false);

  const calculateNights = () => {
    const timeDiff = checkOut.getTime() - checkIn.getTime();
    const nights = timeDiff / (1000 * 3600 * 24);
    return Math.max(1, Math.ceil(nights));
  };

  const calculateTotal = () => {
    const nights = calculateNights();
    return (hotel.price * nights * rooms).toFixed(2);
  };

  const handleConfirmBooking = async () => {
    if (!auth.currentUser) {
      Alert.alert(
        'Sign In Required', 
        'Please sign in to make a booking.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Sign In', 
            onPress: () => navigation.navigate('AuthStack')
          }
        ]
      );
      return;
    }

    if (checkOut <= checkIn) {
      Alert.alert('Error', 'Check-out date must be after check-in date.');
      return;
    }

    setLoading(true);
    try {
      const bookingData = {
        userId: auth.currentUser.uid,
        hotelId: hotel.id,
        hotelName: hotel.name,
        hotelImage: hotel.image,
        checkIn: checkIn,
        checkOut: checkOut,
        guests: guests,
        rooms: rooms,
        total: calculateTotal(),
        status: 'confirmed',
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'bookings'), bookingData);

      Alert.alert(
        'Booking Confirmed! 🎉',
        `Your stay at ${hotel.name} for $${calculateTotal()} has been confirmed.`,
        [
          {
            text: 'View Bookings',
            onPress: () => navigation.navigate('AppStack', { 
              screen: 'MainTabs', 
              params: { screen: 'ProfileTab' }
            }),
          },
          {
            text: 'Continue Exploring',
            onPress: () => navigation.navigate('AppStack', { 
              screen: 'MainTabs', 
              params: { screen: 'ExploreTab' }
            }),
          }
        ]
      );

    } catch (error) {
      console.error('Error adding booking: ', error);
      Alert.alert('Error', 'Failed to save booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onDateChange = (event, selectedDate, type) => {
    setShowDatePicker({ in: false, out: false });
    if (selectedDate) {
      if (type === 'in') {
        setCheckIn(selectedDate);
        if (checkOut <= selectedDate) {
          setCheckOut(new Date(selectedDate.getTime() + 86400000));
        }
      } else {
        setCheckOut(selectedDate);
      }
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Book Your Stay</Text>
      <Text style={styles.hotelName}>{hotel.name}</Text>

  
      <View style={styles.section}>
        <Text style={styles.label}>Check-in Date</Text>
        <TouchableOpacity 
          style={styles.dateButton}
          onPress={() => setShowDatePicker({ ...showDatePicker, in: true })}
          disabled={loading}
        >
          <Text style={styles.dateText}>{formatDate(checkIn)}</Text>
        </TouchableOpacity>
        {showDatePicker.in && (
          <DateTimePicker
            value={checkIn}
            mode="date"
            display="default"
            onChange={(event, date) => onDateChange(event, date, 'in')}
            minimumDate={new Date()}
          />
        )}
      </View>

    
      <View style={styles.section}>
        <Text style={styles.label}>Check-out Date</Text>
        <TouchableOpacity 
          style={styles.dateButton}
          onPress={() => setShowDatePicker({ ...showDatePicker, out: true })}
          disabled={loading}
        >
          <Text style={styles.dateText}>{formatDate(checkOut)}</Text>
        </TouchableOpacity>
        {showDatePicker.out && (
          <DateTimePicker
            value={checkOut}
            mode="date"
            display="default"
            onChange={(event, date) => onDateChange(event, date, 'out')}
            minimumDate={new Date(checkIn.getTime() + 86400000)}
          />
        )}
      </View>

    
      <View style={styles.section}>
        <Text style={styles.label}>Guests</Text>
        <View style={styles.counterContainer}>
          <TouchableOpacity 
            style={[styles.counterButton, loading && styles.buttonDisabled]}
            onPress={() => setGuests(Math.max(1, guests - 1))}
            disabled={loading}
          >
            <Text style={styles.counterText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.counterValue}>{guests}</Text>
          <TouchableOpacity 
            style={[styles.counterButton, loading && styles.buttonDisabled]}
            onPress={() => setGuests(guests + 1)}
            disabled={loading}
          >
            <Text style={styles.counterText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

     
      <View style={styles.section}>
        <Text style={styles.label}>Rooms</Text>
        <View style={styles.counterContainer}>
          <TouchableOpacity 
            style={[styles.counterButton, loading && styles.buttonDisabled]}
            onPress={() => setRooms(Math.max(1, rooms - 1))}
            disabled={loading}
          >
            <Text style={styles.counterText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.counterValue}>{rooms}</Text>
          <TouchableOpacity 
            style={[styles.counterButton, loading && styles.buttonDisabled]}
            onPress={() => setRooms(rooms + 1)}
            disabled={loading}
          >
            <Text style={styles.counterText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

   
      <View style={styles.section}>
        <Text style={styles.label}>Stay Duration</Text>
        <Text style={styles.durationText}>
          {calculateNights()} night{calculateNights() > 1 ? 's' : ''}
        </Text>
      </View>

     
      <View style={styles.priceSection}>
        <Text style={styles.priceTitle}>Price Breakdown</Text>
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>
            ${hotel.price} × {calculateNights()} nights × {rooms} room{rooms > 1 ? 's' : ''}
          </Text>
          <Text style={styles.priceValue}>${calculateTotal()}</Text>
        </View>
      </View>

      
      <View style={styles.totalSection}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalAmount}>${calculateTotal()}</Text>
      </View>

     
      <TouchableOpacity 
        style={[styles.confirmButton, loading && styles.buttonDisabled]} 
        onPress={handleConfirmBooking}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.confirmButtonText}>Confirm Booking</Text>
        )}
      </TouchableOpacity>

 
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        disabled={loading}
      >
        <Text style={styles.backButtonText}>Back to Hotel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    color: '#1a1a1a',
  },
  hotelName: {
    fontSize: 20,
    color: '#FF385C',
    textAlign: 'center',
    marginBottom: 40,
    fontWeight: '600',
  },
  section: {
    marginBottom: 28,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  dateButton: {
    borderWidth: 2,
    borderColor: '#e8e8e8',
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#fafafa',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    fontWeight: '500',
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderColor: '#e8e8e8',
    borderRadius: 16,
    padding: 12,
    backgroundColor: '#fafafa',
  },
  counterButton: {
    backgroundColor: '#FF385C',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF385C',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  counterText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  counterValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  durationText: {
    fontSize: 18,
    color: '#FF385C',
    fontWeight: '700',
    textAlign: 'center',
    padding: 16,
    backgroundColor: '#FFF5F7',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFE4E8',
  },
  priceSection: {
    backgroundColor: '#f8fafc',
    padding: 24,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  priceTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1a1a1a',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    color: '#666',
    fontSize: 15,
    flex: 1,
    flexWrap: 'wrap',
  },
  priceValue: {
    fontWeight: '700',
    color: '#1a1a1a',
    fontSize: 16,
    marginLeft: 12,
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 2,
    borderTopColor: '#f1f5f9',
    paddingTop: 20,
    marginBottom: 32,
  },
  totalLabel: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  totalAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF385C',
  },
  confirmButton: {
    backgroundColor: '#FF385C',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#FF385C',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonDisabled: {
    backgroundColor: '#cbd5e1',
    shadowOpacity: 0,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  backButton: {
    padding: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e8e8e8',
    borderRadius: 16,
    marginBottom: 20,
    backgroundColor: '#fafafa',
  },
  backButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
});