#!/bin/sh
set -e

# Create cert config temp file 
cat > /tmp/ssl-config.cnf << EOF
[req]
default_bits = 4096
prompt = no
default_md = sha256
distinguished_name = dn
x509_extensions = v3_req

[dn]
C = CO
ST = Atlantico
L = Barranquilla
O = Jala
OU = Development
CN = localhost

[v3_req]
keyUsage = keyEncipherment, dataEncipherment, digitalSignature
extendedKeyUsage = serverAuth
subjectAltName = @alt_names

[alt_names]
DNS.1 = localhost
IP.1 = 127.0.0.1
IP.2 = ::1
EOF

echo "Generating private key..."
openssl genrsa -out key.pem 4096

echo "Generating Certificate Signing Request (CSR)..."
openssl req -new -key key.pem -out csr.pem -config /tmp/ssl-config.cnf

echo "Generating SSL Certificate using CSR..."
openssl x509 -req -in csr.pem -signkey key.pem -out cert.pem -days 365 -extensions v3_req -extfile /tmp/ssl-config.cnf

# Clean temp config file
rm -f /tmp/ssl-config.cnf
