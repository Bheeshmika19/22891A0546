import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Log } from '@/lib/logging-middleware';
import { demoBackend } from '@/lib/demo-backend';
import { LogLevel, LogStack, LogPackage } from '@/types/logging';

interface LogEntry {
  id: string;
  timestamp: string;
  stack: LogStack;
  level: LogLevel;
  package: LogPackage;
  message: string;
  status: 'success' | 'failed';
}

export default function LoggingDemo() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const addLog = (stack: LogStack, level: LogLevel, pkg: LogPackage, message: string, status: 'success' | 'failed' = 'success') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      stack,
      level,
      package: pkg,
      message,
      status
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const simulateFrontendLogs = async () => {
    setIsLoading(true);
    try {
      // Simulate frontend logging scenarios
      await Log('frontend', 'info', 'page', 'User navigated to dashboard page');
      addLog('frontend', 'info', 'page', 'User navigated to dashboard page');

      await Log('frontend', 'debug', 'component', 'UserProfile component mounted with props');
      addLog('frontend', 'debug', 'component', 'UserProfile component mounted with props');

      await Log('frontend', 'info', 'api', 'Fetching user data from API');
      addLog('frontend', 'info', 'api', 'Fetching user data from API');

      await Log('frontend', 'warn', 'component', 'Deprecated prop usage detected in Button component');
      addLog('frontend', 'warn', 'component', 'Deprecated prop usage detected in Button component');

      await Log('frontend', 'error', 'api', 'API request failed with status 404');
      addLog('frontend', 'error', 'api', 'API request failed with status 404');

    } catch (error) {
      addLog('frontend', 'error', 'component', 'Failed to create log entry', 'failed');
    } finally {
      setIsLoading(false);
    }
  };

  const simulateBackendLogs = async () => {
    setIsLoading(true);
    try {
      await demoBackend.simulateUserRegistration({ 
        email: 'user@example.com', 
        name: 'John Doe' 
      });
      
      // Add corresponding frontend logs
      addLog('backend', 'info', 'handler', 'User registration request received');
      addLog('backend', 'debug', 'handler', 'Validating user data for email: user@example.com');
      addLog('backend', 'info', 'db', 'User record created successfully');
      
    } catch (error) {
      addLog('backend', 'error', 'handler', 'User registration failed', 'failed');
    } finally {
      setIsLoading(false);
    }
  };

  const simulateDataProcessing = async () => {
    setIsLoading(true);
    try {
      await demoBackend.simulateDataProcessing();
      
      addLog('backend', 'info', 'service', 'Starting data processing job');
      addLog('backend', 'debug', 'cache', 'Checking cache for processed data');
      addLog('backend', 'info', 'cache', 'Cache miss - proceeding with data processing');
      addLog('backend', 'info', 'repository', 'Fetching raw data from database');
      addLog('backend', 'info', 'service', 'Data processing completed successfully');
      
    } catch (error) {
      addLog('backend', 'error', 'service', 'Data processing failed', 'failed');
    } finally {
      setIsLoading(false);
    }
  };

  const simulateErrorScenario = async () => {
    setIsLoading(true);
    try {
      await demoBackend.simulateDatabaseError();
    } catch (error) {
      addLog('backend', 'fatal', 'db', 'Critical database connection failure');
      addLog('backend', 'error', 'controller', 'Database operation failed due to connection issues');
    } finally {
      setIsLoading(false);
    }
  };

  const clearLogs = () => {
    setLogs([]);
  };

  const getLevelColor = (level: LogLevel) => {
    switch (level) {
      case 'debug': return 'bg-gray-500';
      case 'info': return 'bg-blue-500';
      case 'warn': return 'bg-yellow-500';
      case 'error': return 'bg-red-500';
      case 'fatal': return 'bg-red-800';
      default: return 'bg-gray-500';
    }
  };

  const getStackColor = (stack: LogStack) => {
    return stack === 'backend' ? 'bg-green-500' : 'bg-purple-500';
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          Logging Middleware Demo
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Interactive demonstration of the reusable logging middleware that integrates with the Affordmed test server API.
        </p>
      </div>

      <Tabs defaultValue="demo" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="demo">Interactive Demo</TabsTrigger>
          <TabsTrigger value="logs">Live Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="demo" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Badge className="bg-purple-500">Frontend</Badge>
                  Frontend Logging
                </CardTitle>
                <CardDescription>
                  Simulate frontend application logging scenarios including page navigation, component lifecycle, and API interactions.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={simulateFrontendLogs} 
                  disabled={isLoading}
                  className="w-full"
                >
                  Simulate Frontend Logs
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Badge className="bg-green-500">Backend</Badge>
                  Backend Logging
                </CardTitle>
                <CardDescription>
                  Simulate backend service operations including user registration, database operations, and business logic processing.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  onClick={simulateBackendLogs} 
                  disabled={isLoading}
                  className="w-full"
                  variant="outline"
                >
                  User Registration Flow
                </Button>
                <Button 
                  onClick={simulateDataProcessing} 
                  disabled={isLoading}
                  className="w-full"
                  variant="outline"
                >
                  Data Processing Job
                </Button>
                <Button 
                  onClick={simulateErrorScenario} 
                  disabled={isLoading}
                  className="w-full"
                  variant="destructive"
                >
                  Error Scenario
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Logging Middleware Features</CardTitle>
              <CardDescription>
                Key features and capabilities of the implemented logging middleware
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <h3 className="font-semibold">Reusable Function</h3>
                  <p className="text-sm text-muted-foreground">Log(stack, level, package, message)</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <h3 className="font-semibold">Authentication</h3>
                  <p className="text-sm text-muted-foreground">Automatic token management</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <h3 className="font-semibold">Error Handling</h3>
                  <p className="text-sm text-muted-foreground">Graceful failure management</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Live Log Stream</h2>
            <Button onClick={clearLogs} variant="outline" size="sm">
              Clear Logs
            </Button>
          </div>
          
          <Card>
            <CardContent className="p-0">
              <ScrollArea className="h-96 w-full">
                <div className="p-4 space-y-2">
                  {logs.length === 0 ? (
                    <div className="text-center text-muted-foreground py-8">
                      No logs yet. Run a simulation to see logs appear here.
                    </div>
                  ) : (
                    logs.map((log, index) => (
                      <div key={log.id}>
                        <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                          <div className="flex gap-2">
                            <Badge className={getStackColor(log.stack)} variant="secondary">
                              {log.stack}
                            </Badge>
                            <Badge className={getLevelColor(log.level)} variant="secondary">
                              {log.level}
                            </Badge>
                            <Badge variant="outline">
                              {log.package}
                            </Badge>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{log.message}</p>
                            <p className="text-xs text-muted-foreground">{log.timestamp}</p>
                          </div>
                          <div className="flex-shrink-0">
                            <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                              {log.status}
                            </Badge>
                          </div>
                        </div>
                        {index < logs.length - 1 && <Separator className="my-2" />}
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}