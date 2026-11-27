/**
 * VEILIX Demo Data
 * Completely synthetic sample data covering all six PII categories.
 * No real personal information is used.
 */

export const DEMO_NOTICE =
  'Demo data only. No real personal information is used.';

export const DEMO_TEXT = `VEILIX Privacy Demonstration Document
=====================================

This document contains synthetic sample data for demonstrating the
VEILIX PII detection and sanitization engine. All names, emails,
phone numbers, IDs, and card numbers below are fictional and generated
for testing purposes only.

CONTACT INFORMATION
-------------------
Name: Arjun Mehta
Email: arjun.mehta@example.com
Alternate Email: support@veilix-demo.in
Phone: +91 98765 43210
Phone: 09876543210
Work Phone: +91-91234-56789

IDENTIFIERS
-----------
PAN: ABCDE1234F
PAN: XYZAB9876C
Aadhaar: 1234 5678 9012
Aadhaar: 4321-8765-4321

NETWORK
-------
IPv4: 192.168.1.1
IPv4: 10.0.0.5
IPv4: 172.16.254.3

PAYMENT CARD
------------
Card: 4532 0148 7654 3210 (test card - passes Luhn)
Card: 5500 0000 0000 0004 (test card - passes Luhn)

NOTES
-----
This is a demonstration. Automated detection may miss sensitive
information or identify non-sensitive text. Review the sanitized
output before sharing.

All processing happens locally in your browser. No document content
is transmitted to any server.`;

/**
 * Synthetic CSV data for testing file processing.
 * Includes headers and rows with various PII categories.
 */
export const DEMO_CSV = `employee_id,name,email,phone,pan,aadhaar,ip_address,notes
EMP001,Arjun Mehta,arjun.mehta@example.com,+91 98765 43210,ABCDE1234F,1234 5678 9012,192.168.1.1,Engineering team
EMP002,Priya Sharma,priya.sharma@demo.in,9123456789,XYZAB9876C,4321-8765-4321,10.0.0.5,HR department
EMP003,Rahul Verma,rahul.verma@test.com,+91-99887-76655,PQRST1122W,876543210987,172.16.254.3,Research team
EMP004,Neha Reddy,neha.reddy@example.co.in,9876543210,LMNOP3344X,112233445566,192.168.1.100,Customer support
`;
