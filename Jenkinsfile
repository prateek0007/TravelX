pipeline {
    agent none

    stages {
        stage('Backend tests') {
            agent { docker { image 'python:3.13-slim' } }
            environment { DATABASE_URL = 'sqlite://' }
            steps {
                dir('backend') {
                    sh '''
                        python -m venv .ci-venv
                        .ci-venv/bin/pip install --no-cache-dir -r requirements.txt
                        .ci-venv/bin/python -m pytest -q
                    '''
                }
            }
        }
    }
}
