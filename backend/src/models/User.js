const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't include password in queries by default
  },
  referralCode: {
    type: String,
    unique: true,
    required: true,
    uppercase: true
  },
  role: {
    type: String,
    enum: ['intern', 'admin'],
    default: 'intern'
  },
  totalDonations: {
    type: Number,
    default: 0,
    min: [0, 'Total donations cannot be negative']
  },
  referrals: {
    type: Number,
    default: 0,
    min: [0, 'Referrals cannot be negative']
  },
  achievements: [{
    name: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    unlockedAt: {
      type: Date,
      default: Date.now
    },
    icon: {
      type: String,
      default: '🏆'
    }
  }],
  profile: {
    avatar: {
      type: String,
      default: null
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters']
    },
    socialLinks: {
      linkedin: String,
      twitter: String,
      github: String
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  lastLogin: {
    type: Date,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for better query performance
userSchema.index({ email: 1 });
userSchema.index({ referralCode: 1 });
userSchema.index({ totalDonations: -1 });

// Virtual for user's rank
userSchema.virtual('rank').get(function() {
  // This would be calculated dynamically in the service layer
  return this._rank || 0;
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  // Only hash password if it's been modified
  if (!this.isModified('password')) return next();
  
  try {
    // Hash password with cost of 12
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to generate referral code
userSchema.pre('save', function(next) {
  if (!this.referralCode && this.name) {
    // Generate referral code from name
    const nameInitials = this.name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase();
    
    this.referralCode = `${nameInitials}${new Date().getFullYear()}`;
  }
  next();
});

// Instance method to check password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Instance method to generate referral code
userSchema.methods.generateReferralCode = function() {
  const nameInitials = this.name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase();
  
  return `${nameInitials}${new Date().getFullYear()}`;
};

// Instance method to add achievement
userSchema.methods.addAchievement = function(achievement) {
  // Check if achievement already exists
  const existingAchievement = this.achievements.find(
    ach => ach.name === achievement.name
  );
  
  if (!existingAchievement) {
    this.achievements.push(achievement);
    return this.save();
  }
  
  return Promise.resolve(this);
};

// Instance method to update donation total and check for achievements
userSchema.methods.updateDonationTotal = async function(amount) {
  this.totalDonations += amount;
  
  // Check for achievement milestones
  const milestones = [
    { amount: 100, name: 'First Donation', description: 'Raised your first $100', icon: '🌟' },
    { amount: 1000, name: 'Rising Star', description: 'Reached $1,000 in donations', icon: '🔥' },
    { amount: 2000, name: 'Top Performer', description: 'Raised over $2,000', icon: '💎' },
    { amount: 5000, name: 'Elite Fundraiser', description: 'Reached $5,000 milestone', icon: '🏅' },
    { amount: 10000, name: 'Champion', description: 'Reached $10,000 milestone', icon: '👑' },
    { amount: 25000, name: 'Impact Hero', description: 'Reached $25,000 milestone', icon: '🌍' }
  ];
  
  for (const milestone of milestones) {
    if (this.totalDonations >= milestone.amount) {
      await this.addAchievement(milestone);
    }
  }
  
  return this.save();
};

// Static method to get leaderboard
userSchema.statics.getLeaderboard = function(limit = 10) {
  return this.find({ isActive: true })
    .select('name totalDonations referrals achievements profile.avatar')
    .sort({ totalDonations: -1 })
    .limit(limit);
};

// Static method to find by referral code
userSchema.statics.findByReferralCode = function(referralCode) {
  return this.findOne({ referralCode: referralCode.toUpperCase() });
};

module.exports = mongoose.model('User', userSchema);