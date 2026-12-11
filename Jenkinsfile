pipeline {
    agent any

    tools {
        nodejs 'NodeJS-22'
        maven 'Maven-3.9'
        jdk 'JDK-21'
    }

    environment {
        FRONTEND_PORT = '3000'
        BACKEND_PORT = '5001'
        APP_URL = "http://localhost:${env.FRONTEND_PORT}"
        API_URL = "http://localhost:${env.BACKEND_PORT}/api"
        CYPRESS_BASE_URL = "http://localhost:${env.FRONTEND_PORT}"
        CI = 'true'
    }

    options {
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timeout(time: 30, unit: 'MINUTES')
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Pulling source code from Git repository...'
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                echo 'Installing Node.js dependencies for backend, frontend, and Cypress...'
                sh 'npm --prefix backend ci || npm --prefix backend install'
                sh 'npm --prefix frontend ci || npm --prefix frontend install'
                sh 'npm --prefix cypress-automation ci || npm --prefix cypress-automation install'
            }
        }

        stage('Build') {
            steps {
                echo 'Building React frontend application...'
                sh 'npm --prefix frontend run build'
            }
        }

        stage('Backend Setup') {
            steps {
                echo 'Configuring MongoDB connection, seeding baseline data, and starting services...'
                withCredentials([
                    string(credentialsId: 'wms-mongo-uri', variable: 'MONGO_URI'),
                    string(credentialsId: 'wms-jwt-secret', variable: 'JWT_SECRET')
                ]) {
                    sh '''
                        set -e
                        PORT=${BACKEND_PORT} MONGO_URI="${MONGO_URI}" JWT_SECRET="${JWT_SECRET}" node backend/src/seed/runSeed.js
                        nohup env PORT=${BACKEND_PORT} MONGO_URI="${MONGO_URI}" JWT_SECRET="${JWT_SECRET}" node backend/server.js > backend-ci.log 2>&1 &
                        echo $! > backend.pid

                        nohup npm --prefix frontend run preview -- --port ${FRONTEND_PORT} --host 127.0.0.1 > frontend-ci.log 2>&1 &
                        echo $! > frontend.pid

                        for i in $(seq 1 30); do
                            if curl -sf http://localhost:${BACKEND_PORT}/api/health >/dev/null && curl -sf http://localhost:${FRONTEND_PORT} >/dev/null; then
                                echo "Backend and Frontend are healthy."
                                exit 0
                            fi
                            sleep 1
                        done
                        echo "Services failed health check"
                        exit 1
                    '''
                }
            }
        }

        stage('Selenium Testing') {
            steps {
                echo 'Executing Maven TestNG Selenium Automation Suite...'
                withCredentials([
                    usernamePassword(
                        credentialsId: 'wms-demo-credentials',
                        usernameVariable: 'WMS_DEMO_EMAIL',
                        passwordVariable: 'WMS_DEMO_PASSWORD'
                    )
                ]) {
                    sh '''
                        cd selenium-automation
                        mvn clean test \
                            -Dheadless=true \
                            -Dapp.url="${APP_URL}" \
                            -Dapi.url="${API_URL}" \
                            -Ddemo.email="${WMS_DEMO_EMAIL}" \
                            -Ddemo.password="${WMS_DEMO_PASSWORD}"
                    '''
                }
            }
        }

        stage('Cypress Testing') {
            steps {
                echo 'Executing Cypress Login Validation (TC07)...'
                withCredentials([
                    usernamePassword(
                        credentialsId: 'wms-demo-credentials',
                        usernameVariable: 'WMS_DEMO_EMAIL',
                        passwordVariable: 'WMS_DEMO_PASSWORD'
                    )
                ]) {
                    sh '''
                        unset ELECTRON_RUN_AS_NODE
                        cd cypress-automation
                        npx cypress run \
                            --config baseUrl="${CYPRESS_BASE_URL}" \
                            --env ADMIN_EMAIL="${WMS_DEMO_EMAIL}",ADMIN_PASSWORD="${WMS_DEMO_PASSWORD}"
                    '''
                }
            }
        }

        stage('Generate Reports') {
            steps {
                echo 'Verifying Extent Reports and Cypress Mochawesome Reports...'
                sh '''
                    mkdir -p reports-bundle/extent reports-bundle/cypress reports-bundle/jmeter
                    cp -R selenium-automation/reports/* reports-bundle/extent/ || true
                    cp -R cypress-automation/cypress/reports/* reports-bundle/cypress/ || true
                    ls -la reports-bundle/extent reports-bundle/cypress
                '''
            }
        }

        stage('Archive Artifacts') {
            steps {
                echo 'Archiving test reports, logs, and screenshots...'
                archiveArtifacts(
                    artifacts: 'selenium-automation/reports/**, selenium-automation/screenshots/**, selenium-automation/logs/**, cypress-automation/cypress/reports/**, cypress-automation/cypress/screenshots/**, reports-bundle/**',
                    allowEmptyArchive: true,
                    fingerprint: true
                )
            }
        }
    }

    post {
        always {
            sh '''
                if [ -f backend.pid ]; then kill $(cat backend.pid) || true; rm -f backend.pid; fi
                if [ -f frontend.pid ]; then kill $(cat frontend.pid) || true; rm -f frontend.pid; fi
            '''
        }
        failure {
            echo 'Build failed: Critical automated tests or build checks did not pass. Inspect archived Extent and Cypress reports.'
            archiveArtifacts(
                artifacts: 'backend-ci.log, frontend-ci.log, selenium-automation/screenshots/**, cypress-automation/cypress/screenshots/**',
                allowEmptyArchive: true
            )
        }
    }
}
