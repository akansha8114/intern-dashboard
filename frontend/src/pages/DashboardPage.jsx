import React from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { useQuery } from 'react-query';

import { useAuth } from '../hooks/useAuth';
import { userService } from '../services/userService';

import ProfileCard from '../components/dashboard/ProfileCard';
import StatsCard from '../components/dashboard/StatsCard';
import RewardsSection from '../components/dashboard/RewardsSection';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Card from '../components/common/Card';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: 'easeOut'
    }
  }
};

const DashboardPage = () => {
  const { user, refreshUser } = useAuth();

  // Fetch user stats
  const {
    data: userStats,
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats
  } = useQuery(
    ['userStats', user?.id],
    () => userService.getUserStats(user?.id),
    {
      enabled: !!user?.id,
      staleTime: 2 * 60 * 1000, // 2 minutes
      refetchOnMount: false,
      onSuccess: (data) => {
        // Update user data if stats have changed
        if (data?.user) {
          refreshUser();
        }
      }
    }
  );

  // Fetch recent activities
  const {
    data: recentActivities,
    isLoading: activitiesLoading
  } = useQuery(
    ['recentActivities', user?.id],
    () => userService.getRecentActivities(user?.id),
    {
      enabled: !!user?.id,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  if (statsLoading) {
    return <LoadingSpinner />;
  }

  if (statsError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold text-red-600 mb-4">
            Error Loading Dashboard
          </h2>
          <p className="text-gray-600 mb-6">
            {statsError.message || 'Something went wrong'}
          </p>
          <button
            onClick={() => refetchStats()}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Try Again
          </button>
        </Card>
      </div>
    );
  }

  const stats = userStats?.data || {};
  const activities = recentActivities?.data || [];

  return (
    <>
      <Helmet>
        <title>Dashboard - Intern Portal</title>
        <meta name="description" content="View your donation stats and achievements" />
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          {/* Welcome Section */}
          <motion.div variants={itemVariants} className="text-center text-white mb-8">
            <h1 className="text-4xl font-bold mb-4">
              Welcome back, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-xl opacity-90">
              Track your impact and unlock amazing rewards
            </p>
          </motion.div>

          {/* Stats Grid */}
          <motion.div
            variants={containerVariants}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <motion.div variants={itemVariants}>
              <ProfileCard user={user} />
            </motion.div>

            <motion.div variants={itemVariants}>
              <StatsCard
                title="Referral Code"
                value={user?.referralCode || 'N/A'}
                subtitle="Share with friends!"
                icon="🔗"
                gradient="from-blue-500 to-cyan-500"
                copyable
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <StatsCard
                title="Total Donations"
                value={`${(user?.totalDonations || 0).toLocaleString()}`}
                subtitle="Keep up the great work!"
                icon="💰"
                gradient="from-green-500 to-emerald-500"
                trend={stats.donationTrend}
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <StatsCard
                title="Referrals"
                value={user?.referrals || 0}
                subtitle="People you've helped"
                icon="👥"
                gradient="from-purple-500 to-pink-500"
                trend={stats.referralTrend}
              />
            </motion.div>
          </motion.div>

          {/* Additional Stats Row */}
          <motion.div
            variants={containerVariants}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <motion.div variants={itemVariants}>
              <StatsCard
                title="Your Rank"
                value={`#${stats.rank || 'N/A'}`}
                subtitle="Global leaderboard"
                icon="🏆"
                gradient="from-yellow-500 to-orange-500"
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <StatsCard
                title="This Month"
                value={`${(stats.monthlyDonations || 0).toLocaleString()}`}
                subtitle="Donations this month"
                icon="📈"
                gradient="from-indigo-500 to-purple-500"
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <StatsCard
                title="Goal Progress"
                value={`${Math.min(100, Math.round((user?.totalDonations || 0) / 50 * 100))}%`}
                subtitle="Towards next milestone"
                icon="🎯"
                gradient="from-pink-500 to-rose-500"
              />
            </motion.div>
          </motion.div>

          {/* Recent Activity */}
          {activities.length > 0 && (
            <motion.div variants={itemVariants}>
              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">
                  Recent Activity
                </h2>
                <div className="space-y-4">
                  {activities.slice(0, 5).map((activity, index) => (
                    <motion.div
                      key={activity.id || index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{activity.icon}</span>
                        <div>
                          <p className="font-medium text-gray-800">
                            {activity.title}
                          </p>
                          <p className="text-sm text-gray-600">
                            {activity.description}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm text-gray-500">
                        {activity.time}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}

          {/* Rewards Section */}
          <motion.div variants={itemVariants}>
            <RewardsSection
              achievements={user?.achievements || []}
              totalDonations={user?.totalDonations || 0}
            />
          </motion.div>

          {/* Quick Actions */}
          <motion.div variants={itemVariants}>
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6 text-gray-800">
                Quick Actions
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all transform hover:scale-105">
                  <div className="text-2xl mb-2">📧</div>
                  <div className="font-semibold">Share Referral</div>
                  <div className="text-sm opacity-90">Email friends</div>
                </button>

                <button className="p-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all transform hover:scale-105">
                  <div className="text-2xl mb-2">📊</div>
                  <div className="font-semibold">View Reports</div>
                  <div className="text-sm opacity-90">Detailed analytics</div>
                </button>

                <button className="p-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all transform hover:scale-105">
                  <div className="text-2xl mb-2">🎁</div>
                  <div className="font-semibold">Claim Rewards</div>
                  <div className="text-sm opacity-90">Available prizes</div>
                </button>

                <button className="p-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all transform hover:scale-105">
                  <div className="text-2xl mb-2">📱</div>
                  <div className="font-semibold">Social Share</div>
                  <div className="text-sm opacity-90">Spread the word</div>
                </button>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
};

export default DashboardPage;