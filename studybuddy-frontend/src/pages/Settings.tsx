import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, User, Bell, Eye, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

type TextItem = {
  label: string;
  type: 'text' | 'email';
  key: string;
  value: string;
};

type SelectItem = {
  label: string;
  type: 'select';
  key: string;
  value: string;
  options: { value: string; label: string; }[];
};

type ToggleItem = {
  label: string;
  type: 'toggle';
  key: string;
  value: boolean;
};

type SettingItem = TextItem | SelectItem | ToggleItem;

const Settings: React.FC = () => {
  const [settings, setSettings] = useState({
    displayName: 'Student',
    email: 'student@example.com',
    learningStyle: 'visual',
    notifications: true,
    soundEnabled: true,
    darkMode: true,
    privateProfile: true,
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Settings saved successfully!');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const settingGroup = [
    {
      title: 'Profile Settings',
      icon: <User size={20} />,
      items: [
        { label: 'Display Name', type: 'text', key: 'displayName', value: settings.displayName },
        { label: 'Email Address', type: 'email', key: 'email', value: settings.email },
      ] as SettingItem[],
    },
    {
      title: 'Learning Preferences',
      icon: <Eye size={20} />,
      items: [
        {
          label: 'Learning Style',
          type: 'select',
          key: 'learningStyle',
          value: settings.learningStyle,
          options: [
            { value: 'visual', label: 'Visual (diagrams, images)' },
            { value: 'auditory', label: 'Auditory (videos, discussions)' },
            { value: 'kinesthetic', label: 'Kinesthetic (hands-on, interactive)' },
            { value: 'reading', label: 'Reading (text, articles)' },
          ],
        } as SelectItem,
      ] as SettingItem[],
    },
    {
      title: 'Notifications & Sound',
      icon: <Bell size={20} />,
      items: [
        { label: 'Enable Notifications', type: 'toggle', key: 'notifications', value: settings.notifications },
        { label: 'Sound Effects', type: 'toggle', key: 'soundEnabled', value: settings.soundEnabled },
      ] as SettingItem[],
    },
    {
      title: 'Privacy & Security',
      icon: <Lock size={20} />,
      items: [
        { label: 'Private Profile', type: 'toggle', key: 'privateProfile', value: settings.privateProfile },
      ] as SettingItem[],
    },
  ];

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary-500 to-blue-400 bg-clip-text text-transparent">
            Settings
          </h1>
          <p className="text-gray-400">Customize your StudyBuddy experience</p>
        </motion.div>

        {/* Settings Sections */}
        <div className="space-y-6">
          {settingGroup.map((group, groupIdx) => (
            <motion.div
              key={groupIdx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: groupIdx * 0.1 }}
              className="bg-white/5 rounded-xl backdrop-blur-sm border border-white/10 p-6"
            >
              {/* Group Header */}
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                <div className="text-primary-500">{group.icon}</div>
                <h2 className="text-xl font-semibold text-white">{group.title}</h2>
              </div>

              {/* Settings Items */}
              <div className="space-y-4">
                {group.items.map((item, itemIdx) => (
                  <motion.div
                    key={itemIdx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: itemIdx * 0.05 }}
                    className="flex items-center justify-between"
                  >
                    <label className="text-gray-200 font-medium">{item.label}</label>

                    {item.type === 'text' && (
                      <input
                        type="text"
                        value={item.value}
                        onChange={(e) => handleChange(item.key, e.target.value)}
                        className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500/50 focus:bg-white/15 transition-all"
                      />
                    )}

                    {item.type === 'email' && (
                      <input
                        type="email"
                        value={item.value}
                        onChange={(e) => handleChange(item.key, e.target.value)}
                        className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500/50 focus:bg-white/15 transition-all"
                      />
                    )}

                    {item.type === 'select' && (
                      <select
                        value={item.value}
                        onChange={(e) => handleChange(item.key, e.target.value)}
                        className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500/50 focus:bg-white/15 transition-all cursor-pointer"
                      >
                        {(item as SelectItem).options.map(opt => (
                          <option key={opt.value} value={opt.value} className="bg-dark-800">
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    )}

                    {item.type === 'toggle' && (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleChange(item.key, !item.value)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          item.value ? 'bg-primary-500' : 'bg-white/20'
                        }`}
                      >
                        <motion.span
                          initial={false}
                          animate={{ x: item.value ? 20 : 2 }}
                          className="inline-block h-5 w-5 transform rounded-full bg-white"
                        />
                      </motion.button>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Save Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 flex gap-3"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all"
          >
            <Save size={20} />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default Settings;
