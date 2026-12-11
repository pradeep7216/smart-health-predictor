FROM node:20-alpine

# Install Python 3 and ML runtime packages for local fallback inference
RUN apk add --no-cache python3 py3-pip py3-scikit-learn py3-pandas py3-numpy py3-joblib \
    && ln -sf /usr/bin/python3 /usr/bin/python

WORKDIR /app

# Copy package descriptors and install dependencies
COPY package*.json ./
RUN npm install

# Copy application source code before compiling TypeScript
COPY . .

# Compile TypeScript (dist/routes/otp.routes.js, etc.) and remove devDependencies
RUN npm run build && npm prune --omit=dev

# Expose API port
EXPOSE 5000

# Environment defaults
ENV PORT=5000
ENV NODE_ENV=production

# Start Express server
CMD ["npm", "start"]
