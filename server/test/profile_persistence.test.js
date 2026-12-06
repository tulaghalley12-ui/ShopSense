import { describe, it } from 'node:test';
import assert from 'node:assert';
import User from '../models/User.js';
import { applyProfileUpdates } from '../routes/auth.js';

describe('Backend Profile Persistence & User Schema', () => {
  it('initializes User document with full profile fields and omits password in JSON', () => {
    const user = new User({
      name: 'Tashi Dorji',
      email: 'tashi@gcit.edu.bt',
      password: 'Password123!'
    });

    const json = user.toJSON();
    assert.strictEqual(json.password, undefined);
    assert.strictEqual(json.__v, undefined);
    assert.strictEqual(json.bio, '');
    assert.strictEqual(json.profilePicture, '');
    assert.strictEqual(json.phone, '');
    assert.strictEqual(json.address.street, 'Gyalpozhing College of Information Technology');
    assert.deepStrictEqual(json.wishlist, []);
    assert.deepStrictEqual(json.cart, []);
    assert.strictEqual(json.billing.preferredPaymentMethod, 'QR Payment');
    assert.strictEqual(json.preferences.deliveryPreference, 'Hostel Room Delivery');
  });

  it('applies all profile updates and marks nested fields modified for Mongoose saving', () => {
    const user = new User({
      name: 'Tashi Dorji',
      email: 'tashi@gcit.edu.bt',
      password: 'Password123!'
    });

    const modified = [];
    const origMarkModified = user.markModified.bind(user);
    user.markModified = (path) => {
      modified.push(path);
      return origMarkModified(path);
    };

    applyProfileUpdates(user, {
      name: '  Tashi Wangchuk  ',
      bio: 'BSc IT Year 2 at GCIT',
      profilePicture: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
      phone: '+975 17 123 456',
      secondaryPhone: '+975 77 654 321',
      address: {
        street: 'Gyalpozhing College of Information Technology',
        building: 'Block K',
        room: 'K - 203'
      },
      billing: {
        preferredPaymentMethod: 'Direct Payment',
        bankName: 'Bank of Bhutan (mBoB)',
        accountLabel: 'Student Account',
        billingAddress: 'Gyalpozhing College of Information Technology'
      },
      wishlist: [1, 4, 4, -2, 'bad'],
      preferences: {
        favoriteCategories: ['Beverages', 'Stationery'],
        deliveryPreference: 'Campus Store Pickup',
        preferredTimeSlot: 'Evening (5 PM - 9 PM)',
        orderNotifications: false,
        notes: 'Leave at reception'
      }
    });

    assert.strictEqual(user.name, 'Tashi Wangchuk');
    assert.strictEqual(user.bio, 'BSc IT Year 2 at GCIT');
    assert.strictEqual(user.profilePicture, 'data:image/jpeg;base64,/9j/4AAQSkZJRg==');
    assert.strictEqual(user.phone, '+975 17 123 456');
    assert.strictEqual(user.secondaryPhone, '+975 77 654 321');
    assert.strictEqual(user.address.building, 'Block K');
    assert.strictEqual(user.address.room, 'K - 203');
    assert.strictEqual(user.billing.preferredPaymentMethod, 'Direct Payment');
    assert.strictEqual(user.billing.bankName, 'Bank of Bhutan (mBoB)');
    assert.deepStrictEqual(user.wishlist, [1, 4]);
    assert.deepStrictEqual(user.preferences.favoriteCategories, ['Beverages', 'Stationery']);
    assert.strictEqual(user.preferences.deliveryPreference, 'Campus Store Pickup');
    assert.strictEqual(user.preferences.orderNotifications, false);
    assert.ok(modified.includes('address'));
    assert.ok(modified.includes('billing'));
    assert.ok(modified.includes('wishlist'));
    assert.ok(modified.includes('preferences'));
  });

  it('rejects invalid profile picture URLs with 400 error', () => {
    const user = new User({
      name: 'Tashi Dorji',
      email: 'tashi@gcit.edu.bt',
      password: 'Password123!'
    });

    assert.throws(
      () => applyProfileUpdates(user, { profilePicture: 'javascript:alert(1)' }),
      (err) => err.status === 400 && /Profile picture must be a valid/i.test(err.message)
    );
  });
});
