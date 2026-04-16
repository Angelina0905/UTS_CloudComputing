# Gunakan node versi ringan
FROM node:18-alpine

# Tentukan folder kerja di dalam container
WORKDIR /app

# Copy package.json dulu untuk install library
COPY package.json ./
RUN npm install

# Copy semua file backend
COPY . .

# Jalankan aplikasi di port 3000
EXPOSE 3000
CMD ["npm", "start"]