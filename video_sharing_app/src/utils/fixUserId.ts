/**
 * Fix User ID in AsyncStorage
 * Chuyển đổi id thành _id cho user hiện tại
 */

// Run this in React Native Debugger Console or add to a test screen

import AsyncStorage from '@react-native-async-storage/async-storage';

async function fixUserId() {
    try {
        const userData = await AsyncStorage.getItem('@user_data');
        if (userData) {
            const user = JSON.parse(userData);
            console.log('Current user:', user);

            // If user has 'id' but not '_id', convert it
            if (user.id && !user._id) {
                user._id = user.id;
                delete user.id;

                await AsyncStorage.setItem('@user_data', JSON.stringify(user));
                console.log('✅ Fixed user ID:', user);
            } else if (user._id) {
                console.log('✅ User already has _id');
            }
        }
    } catch (error) {
        console.error('Error fixing user ID:', error);
    }
}

// Uncomment to run:
// fixUserId();
