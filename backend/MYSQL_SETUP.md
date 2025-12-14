# MySQL Database Setup Guide

This guide will help you set up the MySQL database using Docker for your Limbus Company website.

## Docker Setup

### 1. Pull and Run MySQL Docker Container

Run the following command to start a MySQL container:

```bash
docker run --name limbus-mysql \
  -e MYSQL_ROOT_PASSWORD=limbuscompany \
  -e MYSQL_DATABASE=LimbusTest \
  -e MYSQL_USER=faust \
  -e MYSQL_PASSWORD=swei \
  -p 3306:3306 \
  -d mysql:8.0
```

**Container Details:**

- **Container Name**: `limbus-mysql`
- **Root Password**: `limbuscompany`
- **Database Name**: `LimbusTest`
- **User**: `faust`
- **User Password**: `swei`
- **Port**: `3306` (mapped to host port 3306)

### 2. Verify Container is Running

```bash
docker ps
```

You should see the `limbus-mysql` container running.

### 3. Stop/Start Container

Go to Docker Desktop to see it.

## Database Configuration in DBeaver

- **Database Type**: `MySQL`
- **Host**: `localhost` (or `127.0.0.1` when connecting from your machine)
- **Port**: `3306`
- **Database**: `LimbusTest`
- **Root Username**: `root`
- **Root Password**: `limbuscompany`

## SQL File Setup

**IMPORTANT**: You must run the SQL files in the following order for the database to function correctly + Container _MUST_ be running:

### Order of Files (Run in this exact order):

1. **Limbus-Data.sql** - Creates the database, tables, and populates initial character/identity data
2. **EGO-Table.sql** - Creates table for EGO's and inserts EGO's into et table
3. **User-Table.sql** - Creates the users table
4. **Team-table.sql** - Creates the teams table
5. **User-Likes-Table.sql** - Creates the user_likes table
6. **User-Collection-Table.sql** - Creates the user_collection table

### Additional Files

1. **Delete-Character.sql** - Test SQL for troubleshooting duplicate ID/EGO, not needed to run
2. **Query-User-Liked.sql** - Queries to see what each user has liked and how many ID/EGO they liked
3. **Query-User-Teams.sql** - Queries to show all users with their teams

### How to Run SQL Files

- In DBeaver, setup the _Database Configuration_ header.
- Copy and paste each .sql file in the order of _Order of Files_ header.

## What Now?

- Once the SQL is setup then proceed to the readme.md of the actual project.
