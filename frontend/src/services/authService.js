// Mock user database (in real app, this would be your backend)
const mockUsers = [
  {
    id: 1,
    name: "Admin User",
    email: "admin@shop.com",
    password: "admin123",
    role: "admin",
    phone: "9999999999",
  },
  {
    id: 2,
    name: "John Doe",
    email: "user@shop.com",
    password: "user123",
    role: "user",
    phone: "8888888888",
  },
];

export const loginUser = async (email, password) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const user = mockUsers.find(u => u.email === email && u.password === password);
  if (user) {
    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return { success: true, user: userWithoutPassword };
  } else {
    return { success: false, error: "Invalid email or password" };
  }
};

export const registerUser = (name, email, password, phone) => {
  const exists = mockUsers.find((u) => u.email === email);
  if (exists) return { success: false, error: "Email already registered" };
  const newUser = {
    id: mockUsers.length + 1,
    name,
    email,
    password,
    role: "user",
    phone,
  };
  mockUsers.push(newUser);
  return { success: true };
};