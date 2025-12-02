FROM node:20 AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run prisma:gen
RUN npm run build


FROM node:20 AS runner

WORKDIR /app
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

COPY package*.json ./

RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

RUN echo "[req]" > /tmp/ssl-config.cnf && \
    echo "default_bits = 4096" >> /tmp/ssl-config.cnf && \
    echo "prompt = no" >> /tmp/ssl-config.cnf && \
    echo "default_md = sha256" >> /tmp/ssl-config.cnf && \
    echo "distinguished_name = dn" >> /tmp/ssl-config.cnf && \
    echo "x509_extensions = v3_req" >> /tmp/ssl-config.cnf && \
    echo "[dn]" >> /tmp/ssl-config.cnf && \
    echo "C = CO" >> /tmp/ssl-config.cnf && \
    echo "ST = Atlantico" >> /tmp/ssl-config.cnf && \
    echo "L = Barranquilla" >> /tmp/ssl-config.cnf && \
    echo "O = Jala" >> /tmp/ssl-config.cnf && \
    echo "OU = Development" >> /tmp/ssl-config.cnf && \
    echo "CN = localhost" >> /tmp/ssl-config.cnf && \
    echo "[v3_req]" >> /tmp/ssl-config.cnf && \
    echo "keyUsage = keyEncipherment, dataEncipherment, digitalSignature" >> /tmp/ssl-config.cnf && \
    echo "extendedKeyUsage = serverAuth" >> /tmp/ssl-config.cnf && \
    echo "subjectAltName = @alt_names" >> /tmp/ssl-config.cnf && \
    echo "[alt_names]" >> /tmp/ssl-config.cnf && \
    echo "DNS.1 = localhost" >> /tmp/ssl-config.cnf && \
    echo "IP.1 = 127.0.0.1" >> /tmp/ssl-config.cnf && \
    echo "IP.2 = ::1" >> /tmp/ssl-config.cnf && \
    openssl genrsa -out key.pem 4096 && \
    openssl req -new -key key.pem -out csr.pem -config /tmp/ssl-config.cnf && \
    openssl x509 -req -in csr.pem -signkey key.pem -out cert.pem -days 365 -extensions v3_req -extfile /tmp/ssl-config.cnf && \
    rm -f /tmp/ssl-config.cnf csr.pem

ENV API_PORT=3001

EXPOSE 3001

CMD ["node", "dist/server.js"]
