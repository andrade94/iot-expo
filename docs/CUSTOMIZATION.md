# Customization Guide

Complete guide for extending and customizing the Expo Mobile Template to build your own app.

## Table of Contents

- [Adding New Screens](#adding-new-screens)
- [Creating Custom Components](#creating-custom-components)
- [Adding Navigation Routes](#adding-navigation-routes)
- [Customizing Theme Colors](#customizing-theme-colors)
- [Adding New API Services](#adding-new-api-services)
- [Form Handling Patterns](#form-handling-patterns)
- [State Management Patterns](#state-management-patterns)
- [Best Practices](#best-practices)

## Adding New Screens

Expo Router uses file-based routing. Add new screens by creating files in the `app/` directory.

### Example: Add a Profile Screen

**1. Create the file:**

```bash
# Create a new screen
touch app/profile.tsx
```

**2. Add the screen code:**

```typescript
// app/profile.tsx
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import useAuth from '@/src/hooks/useAuth';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <ScrollView className="flex-1 bg-gray-900">
      <View className="p-5">
        <Text className="text-2xl font-bold text-white mb-6">
          Profile
        </Text>

        {/* User Info */}
        <View className="bg-gray-800 rounded-xl p-5 mb-4">
          <Text className="text-sm text-gray-400 mb-2">Name</Text>
          <Text className="text-lg text-white mb-4">{user?.name}</Text>

          <Text className="text-sm text-gray-400 mb-2">Email</Text>
          <Text className="text-lg text-white">{user?.email}</Text>
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          onPress={handleLogout}
          className="bg-red-600 rounded-lg py-4 items-center"
        >
          <Text className="text-white font-semibold">Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
```

**3. Navigate to it:**

```typescript
// From any screen
import { useRouter } from 'expo-router';

const router = useRouter();
router.push('/profile');

// Or use Link component
import { Link } from 'expo-router';

<Link href="/profile" asChild>
  <TouchableOpacity className="...">
    <Text>View Profile</Text>
  </TouchableOpacity>
</Link>
```

### Example: Add a Nested Settings Section

**1. Create directory and files:**

```bash
mkdir -p app/settings
touch app/settings/index.tsx
touch app/settings/privacy.tsx
touch app/settings/notifications.tsx
```

**2. Create settings index:**

```typescript
// app/settings/index.tsx
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

export default function SettingsScreen() {
  const router = useRouter();

  const settingsItems = [
    { title: 'Privacy', icon: 'lock', href: '/settings/privacy' },
    { title: 'Notifications', icon: 'notifications', href: '/settings/notifications' },
  ];

  return (
    <View className="flex-1 bg-gray-900 p-5">
      <Text className="text-2xl font-bold text-white mb-6">Settings</Text>

      {settingsItems.map((item) => (
        <TouchableOpacity
          key={item.href}
          onPress={() => router.push(item.href)}
          className="bg-gray-800 rounded-lg p-4 mb-3 flex-row items-center justify-between"
        >
          <View className="flex-row items-center">
            <MaterialIcons name={item.icon} size={24} color="#9CA3AF" />
            <Text className="text-white text-base ml-3">{item.title}</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />
        </TouchableOpacity>
      ))}
    </View>
  );
}
```

**Routes created:**
- `/settings` → Settings list
- `/settings/privacy` → Privacy settings
- `/settings/notifications` → Notification settings

## Creating Custom Components

Build reusable components with NativeWind (Tailwind CSS).

### Example: Custom Button Component

**1. Create component file:**

```bash
mkdir -p components/ui
touch components/ui/Button.tsx
```

**2. Implement the component:**

```typescript
// components/ui/Button.tsx
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { ComponentProps } from 'react';

type ButtonProps = ComponentProps<typeof TouchableOpacity> & {
  title: string;
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
};

export default function Button({
  title,
  variant = 'primary',
  loading = false,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  const variantStyles = {
    primary: 'bg-blue-600 active:bg-blue-700',
    secondary: 'bg-gray-700 active:bg-gray-800',
    danger: 'bg-red-600 active:bg-red-700',
  };

  return (
    <TouchableOpacity
      disabled={disabled || loading}
      className={`
        ${variantStyles[variant]}
        ${disabled || loading ? 'opacity-50' : ''}
        rounded-lg py-4 px-6 items-center justify-center
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color="white" />
      ) : (
        <Text className="text-white font-semibold text-base">{title}</Text>
      )}
    </TouchableOpacity>
  );
}
```

**3. Use the component:**

```typescript
import Button from '@/components/ui/Button';

<Button
  title="Save Changes"
  variant="primary"
  loading={isSaving}
  onPress={handleSave}
/>

<Button
  title="Cancel"
  variant="secondary"
  onPress={handleCancel}
/>

<Button
  title="Delete"
  variant="danger"
  onPress={handleDelete}
/>
```

### Example: Card Component

```typescript
// components/ui/Card.tsx
import { View, Text } from 'react-native';
import { ReactNode } from 'react';

type CardProps = {
  title?: string;
  children: ReactNode;
  className?: string;
};

export default function Card({ title, children, className = '' }: CardProps) {
  return (
    <View className={`bg-gray-800 rounded-xl p-5 ${className}`}>
      {title && (
        <Text className="text-lg font-semibold text-white mb-4">{title}</Text>
      )}
      {children}
    </View>
  );
}
```

**Usage:**

```typescript
<Card title="User Information">
  <Text className="text-white">Name: {user.name}</Text>
  <Text className="text-gray-400">Email: {user.email}</Text>
</Card>
```

## Adding Navigation Routes

### Protected Routes

Protect routes that require authentication:

```typescript
// app/protected-screen.tsx
import { View, Text } from 'react-native';
import { Redirect } from 'expo-router';
import useAuth from '@/src/hooks/useAuth';

export default function ProtectedScreen() {
  const { user } = useAuth();

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <View className="flex-1 bg-gray-900">
      <Text className="text-white">Protected Content</Text>
    </View>
  );
}
```

### Tab Navigation

Create tab navigation using route groups:

**1. Create tab group:**

```bash
mkdir -p app/\(tabs\)
touch app/\(tabs\)/_layout.tsx
touch app/\(tabs\)/index.tsx
touch app/\(tabs\)/profile.tsx
```

**2. Configure tabs:**

```typescript
// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#3B82F6',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          backgroundColor: '#1F2937',
          borderTopColor: '#374151',
        },
        headerStyle: {
          backgroundColor: '#1F2937',
        },
        headerTintColor: '#fff',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
```

## Customizing Theme Colors

### Update Tailwind Configuration

Edit `tailwind.config.js`:

```javascript
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Add your brand colors
        primary: {
          DEFAULT: '#3B82F6',
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6', // DEFAULT
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A',
        },
        secondary: {
          DEFAULT: '#8B5CF6',
          // ... more shades
        },
      },
      fontFamily: {
        // Add custom fonts
        sans: ['Inter', 'sans-serif'],
        mono: ['Courier', 'monospace'],
      },
    },
  },
  plugins: [],
};
```

### Use Custom Colors

```typescript
<View className="bg-primary p-5">
  <Text className="text-primary-900">Custom colored text</Text>
</View>

<TouchableOpacity className="bg-secondary rounded-lg py-4">
  <Text className="text-white">Secondary Button</Text>
</TouchableOpacity>
```

## Adding New API Services

Follow the authentication service pattern to create new API services.

### Example: Tasks Service

**1. Define types:**

```typescript
// src/types/models.ts
export interface Task {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
  due_date: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskData {
  title: string;
  description: string;
  due_date: string;
}
```

**2. Create service:**

```typescript
// src/services/tasks.ts
import api from './api';
import { Task, CreateTaskData } from '../types/models';

class TaskService {
  /**
   * Get all tasks
   */
  async getTasks(): Promise<Task[]> {
    try {
      const response = await api.get<{ data: Task[] }>('/tasks');
      return response.data.data;
    } catch (error) {
      console.error('Get tasks error:', error);
      throw error;
    }
  }

  /**
   * Get single task
   */
  async getTask(id: number): Promise<Task> {
    try {
      const response = await api.get<{ data: Task }>(`/tasks/${id}`);
      return response.data.data;
    } catch (error) {
      console.error('Get task error:', error);
      throw error;
    }
  }

  /**
   * Create new task
   */
  async createTask(data: CreateTaskData): Promise<Task> {
    try {
      const response = await api.post<{ data: Task }>('/tasks', data);
      return response.data.data;
    } catch (error) {
      console.error('Create task error:', error);
      throw error;
    }
  }

  /**
   * Update task
   */
  async updateTask(id: number, data: Partial<CreateTaskData>): Promise<Task> {
    try {
      const response = await api.put<{ data: Task }>(`/tasks/${id}`, data);
      return response.data.data;
    } catch (error) {
      console.error('Update task error:', error);
      throw error;
    }
  }

  /**
   * Delete task
   */
  async deleteTask(id: number): Promise<void> {
    try {
      await api.delete(`/tasks/${id}`);
    } catch (error) {
      console.error('Delete task error:', error);
      throw error;
    }
  }
}

export default new TaskService();
```

**3. Create custom hook (optional):**

```typescript
// src/hooks/useTasks.ts
import { useState, useEffect } from 'react';
import taskService from '../services/tasks';
import { Task } from '../types/models';

export default function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await taskService.getTasks();
      setTasks(data);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  return {
    tasks,
    loading,
    error,
    refetch: fetchTasks,
  };
}
```

**4. Use in components:**

```typescript
import useTasks from '@/src/hooks/useTasks';

export default function TasksScreen() {
  const { tasks, loading, error, refetch } = useTasks();

  if (loading) {
    return <ActivityIndicator />;
  }

  if (error) {
    return <Text className="text-red-500">{error}</Text>;
  }

  return (
    <FlatList
      data={tasks}
      renderItem={({ item }) => <TaskItem task={item} />}
      onRefresh={refetch}
      refreshing={loading}
    />
  );
}
```

## Form Handling Patterns

Use React Hook Form + Zod for robust form handling.

### Example: Create Task Form

```typescript
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import taskService from '@/src/services/tasks';

// Validation schema
const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  description: z.string().min(1, 'Description is required'),
  due_date: z.string().min(1, 'Due date is required'),
});

type TaskFormData = z.infer<typeof taskSchema>;

export default function CreateTaskScreen() {
  const { control, handleSubmit, formState: { errors } } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      due_date: '',
    },
  });

  const onSubmit = async (data: TaskFormData) => {
    try {
      await taskService.createTask(data);
      // Navigate back or show success message
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  return (
    <View className="flex-1 bg-gray-900 p-5">
      {/* Title Input */}
      <View className="mb-4">
        <Text className="text-white mb-2">Title</Text>
        <Controller
          control={control}
          name="title"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              className="bg-gray-800 text-white rounded-lg px-4 py-3"
              placeholder="Enter title"
              placeholderTextColor="#6B7280"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
        {errors.title && (
          <Text className="text-red-500 text-sm mt-1">
            {errors.title.message}
          </Text>
        )}
      </View>

      {/* Description Input */}
      <View className="mb-4">
        <Text className="text-white mb-2">Description</Text>
        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              className="bg-gray-800 text-white rounded-lg px-4 py-3"
              placeholder="Enter description"
              placeholderTextColor="#6B7280"
              multiline
              numberOfLines={4}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
        {errors.description && (
          <Text className="text-red-500 text-sm mt-1">
            {errors.description.message}
          </Text>
        )}
      </View>

      {/* Submit Button */}
      <TouchableOpacity
        onPress={handleSubmit(onSubmit)}
        className="bg-blue-600 rounded-lg py-4 items-center"
      >
        <Text className="text-white font-semibold">Create Task</Text>
      </TouchableOpacity>
    </View>
  );
}
```

## State Management Patterns

### Using Zustand (Recommended for Global State)

**1. Create store:**

```typescript
// src/hooks/useSettings.ts
import { create } from 'zustand';

interface SettingsState {
  theme: 'light' | 'dark';
  notifications: boolean;
  language: string;

  setTheme: (theme: 'light' | 'dark') => void;
  toggleNotifications: () => void;
  setLanguage: (language: string) => void;
}

const useSettings = create<SettingsState>((set) => ({
  theme: 'dark',
  notifications: true,
  language: 'en',

  setTheme: (theme) => set({ theme }),
  toggleNotifications: () => set((state) => ({ notifications: !state.notifications })),
  setLanguage: (language) => set({ language }),
}));

export default useSettings;
```

**2. Use in components:**

```typescript
import useSettings from '@/src/hooks/useSettings';

export default function SettingsScreen() {
  const { theme, notifications, toggleNotifications } = useSettings();

  return (
    <View>
      <Text>Theme: {theme}</Text>
      <Switch value={notifications} onValueChange={toggleNotifications} />
    </View>
  );
}
```

### Using React Query (For Server State)

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import taskService from '@/src/services/tasks';

export default function TasksScreen() {
  const queryClient = useQueryClient();

  // Fetch tasks
  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => taskService.getTasks(),
  });

  // Create task mutation
  const createTask = useMutation({
    mutationFn: taskService.createTask,
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  return (
    <View>
      {isLoading ? <ActivityIndicator /> : <TaskList tasks={tasks} />}
    </View>
  );
}
```

## Best Practices

### 1. File Organization

```
app/
├── (auth)/          # Auth screens
├── (tabs)/          # Tab navigation
├── settings/        # Settings section
└── tasks/           # Tasks section

src/
├── services/        # API services
├── hooks/           # Custom hooks
├── types/           # TypeScript types
└── utils/           # Helper functions

components/
├── ui/              # Reusable UI components
└── features/        # Feature-specific components
```

### 2. Naming Conventions

- **Screens:** `PascalCase` with `Screen` suffix (e.g., `ProfileScreen`)
- **Components:** `PascalCase` (e.g., `Button`, `Card`)
- **Hooks:** `camelCase` with `use` prefix (e.g., `useTasks`)
- **Services:** `camelCase` with `Service` suffix (e.g., `taskService`)
- **Types:** `PascalCase` (e.g., `Task`, `User`)

### 3. Error Handling

Always handle errors in API calls:

```typescript
try {
  const data = await taskService.getTasks();
  setTasks(data);
} catch (error: any) {
  Alert.alert('Error', error.message || 'Something went wrong');
}
```

### 4. Loading States

Show loading indicators for async operations:

```typescript
const [loading, setLoading] = useState(false);

const handleSubmit = async () => {
  setLoading(true);
  try {
    await taskService.createTask(data);
  } finally {
    setLoading(false);
  }
};
```

### 5. TypeScript Types

Always define proper types:

```typescript
// Good
const [tasks, setTasks] = useState<Task[]>([]);

// Avoid
const [tasks, setTasks] = useState([]);
```

### 6. Consistent Styling

Use NativeWind classes consistently:

```typescript
// Good - Tailwind classes
<View className="flex-1 bg-gray-900 p-5">

// Avoid - Inline styles
<View style={{ flex: 1, backgroundColor: '#111827', padding: 20 }}>
```

---

**Next:** Check out [BACKEND_SETUP.md](./BACKEND_SETUP.md) for connecting your Laravel API.
